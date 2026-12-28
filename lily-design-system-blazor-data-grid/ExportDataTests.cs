// ExportData tests — the C# port of the canonical Svelte export-data.test.ts (§8.57–§8.66, §8.78, §8.115).

using System.Collections.Generic;
using System.Linq;
using System.Text;
using LilyDesignSystem.Blazor.Helpers;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class ExportDataTests
{
    private static ExportTable Table(string[] headers, params object?[][] rows)
        => new(headers, rows.Select(r => (IReadOnlyList<object?>)r).ToList());

    /// <summary>Reads a stored-only ZIP back into name → text, checking every CRC.</summary>
    private static Dictionary<string, string> Unzip(byte[] bytes)
    {
        var result = new Dictionary<string, string>();
        var end = bytes.Length - 22;
        Assert.Equal(0x06054B50u, System.BitConverter.ToUInt32(bytes, end));
        var count = System.BitConverter.ToUInt16(bytes, end + 10);
        var entry = (int)System.BitConverter.ToUInt32(bytes, end + 16);
        for (var i = 0; i < count; i++)
        {
            Assert.Equal(0x02014B50u, System.BitConverter.ToUInt32(bytes, entry));
            var crc = System.BitConverter.ToUInt32(bytes, entry + 16);
            var size = (int)System.BitConverter.ToUInt32(bytes, entry + 24);
            var nameLength = System.BitConverter.ToUInt16(bytes, entry + 28);
            var localAt = (int)System.BitConverter.ToUInt32(bytes, entry + 42);
            var name = Encoding.UTF8.GetString(bytes, entry + 46, nameLength);
            var dataAt = localAt + 30 + System.BitConverter.ToUInt16(bytes, localAt + 26) + System.BitConverter.ToUInt16(bytes, localAt + 28);
            var data = bytes.AsSpan(dataAt, size);
            Assert.Equal(crc, ExportData.Crc32(data));
            result[name] = Encoding.UTF8.GetString(data);
            entry += 46 + nameLength;
        }
        return result;
    }

    [Fact]
    public void Section_8_57_Csv_Has_Crlf_Lines_A_Header_And_Quotes_Commas_Quotes_And_Line_Breaks()
    {
        var table = Table(new[] { "a", "b" }, new object?[] { "x,y", "say \"hi\"" }, new object?[] { "two\nlines", 1 });
        Assert.Equal("a,b\r\n\"x,y\",\"say \"\"hi\"\"\"\r\n\"two\nlines\",1\r\n", ExportData.ToCsv(table));
    }

    [Fact]
    public void Section_8_58_Tsv_Uses_Tabs_And_Does_Not_Quote_Commas()
    {
        Assert.Equal("a\tb\r\nx,y\t2\r\n", ExportData.ToTsv(Table(new[] { "a", "b" }, new object?[] { "x,y", 2 })));
    }

    [Fact]
    public void Section_8_59_Formula_Safe_By_Default_For_Strings_Only_Numbers_Untouched_Header_And_Bom_Options()
    {
        var table = Table(new[] { "=h" }, new object?[] { "=SUM(A1)" }, new object?[] { -5 }, new object?[] { "+1" });
        Assert.Equal("'=h\r\n'=SUM(A1)\r\n-5\r\n'+1\r\n", ExportData.ToCsv(table));
        Assert.Equal("=h\r\n=SUM(A1)\r\n-5\r\n+1\r\n", ExportData.ToCsv(table, new DelimitedOptions { Safe = false }));
        Assert.Equal("﻿=SUM(A1)\r\n-5\r\n+1\r\n", ExportData.ToCsv(table, new DelimitedOptions { Safe = false, Header = false, Bom = true }));
    }

    [Fact]
    public void Section_8_60_Booleans_Dates_And_Empty_Cells()
    {
        var table = Table(new[] { "a", "b", "c", "d", "e" }, new object?[] { true, false, null, new System.DateTime(2026, 10, 16, 0, 0, 0, System.DateTimeKind.Utc), new System.DateTime(2026, 10, 16, 9, 30, 0, System.DateTimeKind.Utc) });
        Assert.Equal("a,b,c,d,e\r\nTRUE,FALSE,,2026-10-16,2026-10-16T09:30:00.000Z\r\n", ExportData.ToCsv(table));
    }

    [Fact]
    public void Section_8_61_ColumnName_Counts_A_To_Z_Then_AA()
    {
        Assert.Equal(new[] { "A", "B", "Z", "AA", "AB", "AZ", "BA" }, new[] { 0, 1, 25, 26, 27, 51, 52 }.Select(ExportData.ColumnName).ToArray());
    }

    [Fact]
    public void Section_8_62_A_Valid_Zip_Of_The_Parts_A_Workbook_Needs_Every_Crc_Right()
    {
        var parts = Unzip(ExportData.ToXlsx(Table(new[] { "a" }, new object?[] { 1 })));
        Assert.Equal(new[] { "[Content_Types].xml", "_rels/.rels", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml" }, parts.Keys.OrderBy(k => k, System.StringComparer.Ordinal).ToArray());
    }

    [Fact]
    public void Section_8_63_Cells_Keep_Their_Types_The_Header_Is_Bold_And_Frozen()
    {
        var sheet = Unzip(ExportData.ToXlsx(Table(new[] { "Name", "N", "Flag", "Day" }, new object?[] { "Ann", 3.5, true, new System.DateTime(2026, 10, 16, 0, 0, 0, System.DateTimeKind.Utc) })))["xl/worksheets/sheet1.xml"];
        Assert.Contains("<c r=\"A1\" s=\"3\" t=\"inlineStr\"><is><t xml:space=\"preserve\">Name</t></is></c>", sheet);
        Assert.Contains("<c r=\"B2\"><v>3.5</v></c>", sheet);
        Assert.Contains("<c r=\"C2\" t=\"b\"><v>1</v></c>", sheet);
        Assert.Contains("<c r=\"D2\" s=\"1\">", sheet);
        Assert.Contains("state=\"frozen\"", sheet);
    }

    [Fact]
    public void Dates_Before_Serial_One_Are_Iso_Text_Even_In_Formula_Caches()
    {
        var day = new System.DateOnly(1899, 12, 31);
        var time = new System.DateTime(1899, 12, 31, 23, 59, 59, 999, System.DateTimeKind.Utc);
        var first = day.AddDays(1);
        var table = Table(new[] { "Date", "Copy" },
            new object?[] { day, new ExportFormula("=A2", day) },
            new object?[] { time, new ExportFormula("=A3", time) },
            new object?[] { first, new ExportFormula("=A4", first) },
            new object?[] { time.AddTicks(1), new ExportFormula("=A5", time.AddTicks(1)) });
        var sheet = Unzip(ExportData.ToXlsx(table))["xl/worksheets/sheet1.xml"];
        Assert.Contains("1899-12-31T23:59:59.9990001Z</t>", sheet);
        Assert.Contains("<f>A5</f><v>1899-12-31T23:59:59.9990001Z</v>", sheet);
        Assert.Contains("<c r=\"A2\" t=\"inlineStr\"><is><t xml:space=\"preserve\">1899-12-31</t>", sheet);
        Assert.Contains("<c r=\"B2\" t=\"str\"><f>A2</f><v>1899-12-31</v>", sheet);
        Assert.Contains("<c r=\"A3\" t=\"inlineStr\"><is><t xml:space=\"preserve\">1899-12-31T23:59:59.999Z</t>", sheet);
        Assert.Contains("<c r=\"B3\" t=\"str\"><f>A3</f><v>1899-12-31T23:59:59.999Z</v>", sheet);
        Assert.Contains("<c r=\"A4\" s=\"1\"><v>1</v>", sheet);
        Assert.Contains("<c r=\"B4\" s=\"1\"><f>A4</f><v>1</v>", sheet);
    }

    [Theory]
    [InlineData(29, "😀!", "😀")]
    [InlineData(30, "😀!", "")]
    [InlineData(29, "'😀", "")]
    public void Sheet_Names_Keep_Complete_Characters_At_The_Limit(int length, string tail, string kept)
    {
        var prefix = new string('x', length);
        var xml = Unzip(ExportData.ToXlsx(Table(new[] { "a" }), prefix + tail))["xl/workbook.xml"];
        var sheet = System.Xml.Linq.XDocument.Parse(xml).Descendants().Single(e => e.Name.LocalName == "sheet");
        Assert.Equal(prefix + kept, sheet.Attribute("name")!.Value);
    }

    [Theory]
    [InlineData(1900, 1, 1, 0, "1")]
    [InlineData(1900, 2, 28, 0, "59")]
    [InlineData(1900, 2, 28, 12, "59.5")]
    [InlineData(1900, 3, 1, 0, "61")]
    public void Dates_In_January_And_February_1900_Are_One_Serial_Lower(int year, int month, int day, int hour, string serial)
    {
        var sheet = Unzip(ExportData.ToXlsx(Table(new[] { "D" }, new object?[] { new System.DateTime(year, month, day, hour, 0, 0, System.DateTimeKind.Utc) })))["xl/worksheets/sheet1.xml"];
        Assert.Matches($"<c r=\"A2\" s=\"\\d\"><v>{System.Text.RegularExpressions.Regex.Escape(serial)}</v></c>", sheet);
    }

    [Fact]
    public void Section_8_64_A_Formula_Looking_String_Stays_Text_Empty_Cells_Are_Omitted_Illegal_Characters_Dropped()
    {
        var sheet = Unzip(ExportData.ToXlsx(Table(new[] { "a", "b", "c" }, new object?[] { "=SUM(A1)", null, "x\u0001y" })))["xl/worksheets/sheet1.xml"];
        Assert.Contains("t=\"inlineStr\"><is><t xml:space=\"preserve\">=SUM(A1)</t>", sheet);
        Assert.DoesNotContain("r=\"B2\"", sheet);
        Assert.Contains(">xy<", sheet);
    }

    // tasks.md P99-T11: the edge cases of the formats.
    [Fact]
    public void P99_T11_A_Line_Feed_Or_A_Full_Width_Sign_At_The_Start_Is_Defused()
    {
        foreach (var text in new[] { "\n=1", "＝1", "＋1", "－1", "＠A1" }) Assert.Equal("'" + text, ExportData.CellText(text));
    }

    [Theory]
    [InlineData("'Ward 7'", "Ward 7")]
    [InlineData("Mothers' notes", "Mothers' notes")]
    [InlineData("xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx's notes", "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx")]
    [InlineData("''", "Sheet1")]
    // P65-T24: Excel keeps the sheet name History for itself, in any case.
    [InlineData("History", "Sheet1")]
    [InlineData("'history' ", "Sheet1")]
    [InlineData("History 2026", "History 2026")]
    public void P99_T11_An_Apostrophe_At_Either_End_Of_A_Sheet_Name_Is_Dropped(string name, string expected)
    {
        var workbook = Unzip(ExportData.ToXlsx(Table(new[] { "a" }, new object?[] { 1 }), name))["xl/workbook.xml"];
        Assert.Contains($"<sheet name=\"{expected}\"", workbook);
    }

    [Fact]
    public void P99_T11_Text_Like_A_Character_Code_And_A_Carriage_Return_Are_Written_As_Codes()
    {
        var sheet = Unzip(ExportData.ToXlsx(Table(new[] { "a", "b", "c" }, new object?[] { "_x0041_x0042_ a_xyz_", "a\r\nb", new ExportFormula("=A1", "_x000D_") })))["xl/worksheets/sheet1.xml"];
        Assert.Contains(">_x005F_x0041_x005F_x0042_ a_xyz_</t>", sheet);
        Assert.Contains(">a_x000D_\nb</t>", sheet);
        Assert.Contains("<v>_x005F_x000D_</v>", sheet);
    }

    [Fact]
    public void P99_T11_A_Cell_Holds_32767_Characters_And_One_More_Is_Refused_By_Name()
    {
        ExportData.ToXlsx(Table(new[] { "a" }, new object?[] { new string('x', 32_767) }));
        var error = Assert.Throws<System.ArgumentException>(() => ExportData.ToXlsx(Table(new[] { "a" }, new object?[] { new string('x', 32_768) })));
        Assert.Contains("cell A2 holds 32768 characters", error.Message);
    }

    [Fact]
    public void Section_8_65_The_Sheet_Name_Is_Cleaned_And_Cut_To_31_Characters_The_Output_Is_Reproducible()
    {
        var table = Table(new[] { "a" }, new object?[] { 1 });
        var workbook = Unzip(ExportData.ToXlsx(table, "A/B:C*[D]?" + new string('x', 40)))["xl/workbook.xml"];
        Assert.Matches("name=\"A B C D x{23}\"", workbook);
        Assert.Equal(ExportData.ToXlsx(table), ExportData.ToXlsx(table));
    }

    [Fact]
    public void Section_8_66_Csv_And_Tsv_Files_Carry_A_Bom_ExportFilename_Adds_The_Extension_Once_And_Cleans_The_Name()
    {
        var table = Table(new[] { "a" }, new object?[] { "é" });
        Assert.Equal("﻿a\r\né\r\n", Encoding.UTF8.GetString(ExportData.ExportBytes(table, DataGridExportFormat.Csv)));
        Assert.Equal("report.csv", ExportData.ExportFilename("report", DataGridExportFormat.Csv));
        Assert.Equal("report.csv", ExportData.ExportFilename("report.csv", DataGridExportFormat.Csv));
        Assert.Equal("a-b-c.xlsx", ExportData.ExportFilename("a/b:c", DataGridExportFormat.Xlsx));
        Assert.Equal("export.tsv", ExportData.ExportFilename("  ", DataGridExportFormat.Tsv));
    }

    [Fact]
    public void Section_8_78_Japanese_Accented_And_Emoji_Text_Survives_Csv_Tsv_And_Xlsx_Unchanged()
    {
        var table = Table(new[] { "名前", "Café" }, new object?[] { "にほんご 日本語", "naïve 🌸" });
        Assert.Equal("﻿名前,Café\r\nにほんご 日本語,naïve 🌸\r\n", Encoding.UTF8.GetString(ExportData.ExportBytes(table, DataGridExportFormat.Csv)));
        Assert.Equal("﻿名前\tCafé\r\nにほんご 日本語\tnaïve 🌸\r\n", Encoding.UTF8.GetString(ExportData.ExportBytes(table, DataGridExportFormat.Tsv)));
        var sheet = Unzip(ExportData.ToXlsx(table))["xl/worksheets/sheet1.xml"];
        Assert.Contains(">名前<", sheet);
        Assert.Contains(">にほんご 日本語<", sheet);
        Assert.Contains(">naïve 🌸<", sheet);
    }

    [Fact]
    public void Section_8_115_A_Formula_Cell_Keeps_Its_Expression_With_The_Result_Cached_In_Xlsx_Csv_Carries_Only_The_Result()
    {
        var table = Table(new[] { "Sum", "Text", "Flag", "Empty", "Date" }, new object?[]
        {
            new ExportFormula("=1+2", 3d), new ExportFormula("=\"a\"&\"<b>\"", "a<b>"), new ExportFormula("=TRUE", true), new ExportFormula("=A9", null),
            new ExportFormula("=DATE(2026,10,16)", new System.DateTime(2026, 10, 16, 0, 0, 0, System.DateTimeKind.Utc)),
        });
        var sheet = Unzip(ExportData.ToXlsx(table))["xl/worksheets/sheet1.xml"];
        Assert.Contains("<c r=\"A2\"><f>1+2</f><v>3</v></c>", sheet);
        Assert.Contains("<c r=\"B2\" t=\"str\"><f>\"a\"&amp;\"&lt;b&gt;\"</f><v>a&lt;b&gt;</v></c>", sheet);
        Assert.Contains("<c r=\"C2\" t=\"b\"><f>TRUE</f><v>1</v></c>", sheet);
        Assert.Contains("<c r=\"D2\"><f>A9</f></c>", sheet);
        Assert.Matches("<c r=\"E2\" s=\"1\"><f>DATE\\(2026,10,16\\)</f><v>\\d+</v></c>", sheet);
        Assert.Equal("Sum,Text,Flag,Empty,Date\r\n3,a<b>,TRUE,,2026-10-16\r\n", ExportData.ToCsv(table));
    }

    // P65-T17: the name is an XML attribute, so a quotation mark in it must be escaped.
    [Theory]
    [InlineData("Ward \"A\"")]
    [InlineData("\"quoted\"")]
    [InlineData("Tom's <\"R&D\"> ward")]
    public void The_Sheet_Name_Is_Read_Back_From_A_Well_Formed_Workbook(string name)
    {
        var table = new ExportTable(new[] { "A" }, System.Array.Empty<object?[]>());
        var xml = Unzip(ExportData.ToXlsx(table, name))["xl/workbook.xml"];
        var sheet = System.Linq.Enumerable.Single(System.Xml.Linq.XDocument.Parse(xml).Descendants(), e => e.Name.LocalName == "sheet");
        Assert.Equal(name, sheet.Attribute("name")!.Value);
    }
}
