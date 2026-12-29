# National identifiers research, December 2026

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Research of 2026-12-17 (maintainer request; Phase 96) into national personal identifiers that Lily does not
yet cover, especially in Asia and Africa. It lists what the 94 identifier types (188 components) cover by region, names
the gaps, records what public sources say about each candidate's format and check digit, and proposes a priority order.
This is research, not a decision: the catalog is frozen during P94, and no component, package or task is added by this
document. Every source was read on 2026-12-17 with plain web fetches and searches; a site that refused a fetch is noted.

## Method and rules

- Formats and algorithms are only those a cited source states. Where sources disagree, the disagreement is recorded.
  Where no source states something, it is **unknown**; nothing here is inferred or invented.
- Source quality is marked: **official** (a law, decree, regulator or issuing agency), **institutional** (World Bank
  ID4D, UN agencies, UNICEF, an immigration board, OECD), **library** (an open-source validator such as
  [python-stdnum](https://github.com/arthurdejong/python-stdnum), whose module docstrings cite their own sources), and
  **secondary** (vendors, guides, community projects). A secondary-only format is not ready to implement.
- Population is the country's total, in millions, rounded, from the
  [UN World Population Prospects 2024](https://population.un.org/wpp/); it is not the number of people enrolled. An
  enrolment figure is given only where a source states one.
- Every national identifier is sensitive. "Sensitive" below adds what is specific: a legal confidentiality rule, a sex
  or birth-date digit, or a category that could expose someone to harm.
- Proposed slugs follow the endonym rule in [national-identifiers](../national-identifiers/index.md#naming-normalization); every
  proposed endonym and transliteration needs a native speaker's check before it becomes a catalog row.

## Coverage today, by region

The 94 types use 81 country and territory codes in `spec/national-identifiers/national-person-identifiers.tsv` (the United Kingdom and its four nations count separately; the topic page counts 77 countries). The identifier logic
packages in `~/git/publicprojects-io/identifiers` hold the same 94 (one slug differs: the package is
`ukrayina-rnokpp`, the component `ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv`).

| Region                | Covered                                                                                                      | Gaps (no identifier)                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| East Asia             | China, Taiwan, Hong Kong, South Korea, Japan                                                                 | Mongolia, Macau, North Korea                                                                               |
| South-East Asia       | Indonesia, Thailand, Malaysia, Viet Nam, Singapore, Philippines (PhilHealth only)                            | Philippines national ID (PhilSys), Myanmar, Cambodia, Laos, Brunei, Timor-Leste                            |
| South Asia            | India (Aadhaar), Pakistan, Bangladesh, Sri Lanka                                                             | Nepal, Afghanistan, Bhutan, Maldives; India tax (PAN) and health (ABHA)                                    |
| Central Asia          | Kazakhstan, Uzbekistan                                                                                       | Kyrgyzstan, Tajikistan, Turkmenistan                                                                       |
| West Asia             | Iran, Saudi Arabia, United Arab Emirates, Israel, Türkiye                                                    | Iraq, Jordan, Lebanon, Syria, Yemen, Oman, Kuwait, Qatar, Bahrain, Palestine, Georgia, Armenia, Azerbaijan |
| North Africa          | Egypt                                                                                                        | Morocco, Algeria, Tunisia, Libya, Sudan                                                                    |
| West Africa           | Nigeria, Ghana                                                                                               | Côte d'Ivoire, Senegal, Guinea, Mali, Burkina Faso, Niger, Benin, Togo, Sierra Leone, Liberia, and others  |
| East Africa           | Ethiopia, Mauritius                                                                                          | Kenya, Tanzania, Uganda, Rwanda, Somalia, Madagascar, Malawi, and others                                   |
| Central Africa        | none                                                                                                         | Democratic Republic of the Congo, Cameroon, Angola, Chad, and others                                       |
| Southern Africa       | South Africa                                                                                                 | Botswana, Zimbabwe, Zambia, Mozambique, Namibia, Lesotho, Eswatini                                         |
| Elsewhere (for scale) | 36 codes in the EU, EEA, Switzerland and the UK; Russia, Ukraine; 13 in the Americas; Australia, New Zealand | not in this research                                                                                       |

Africa, with about 1.5 billion people, has 6 of the 81 codes, and Asia 22; Central Africa has none. That is the largest equity gap
against [AGENTS/internationalization.md](../../AGENTS/internationalization.md).

## Candidates

Priority: **P1** a published format from an official or institutional source and a large or under-served population;
**P2** an official length but a structure or check digit known only from library or secondary sources; **P3** format
unconfirmed or contested; **Defer** no public format yet, superseded, or business-only.

| Priority | Country (ISO)      | Identifier                                                 | Format                                                                      | Check digit                                                | Pop. (M) | Proposed slug                                         |
| -------- | ------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------- | -------- | ----------------------------------------------------- |
| P1       | Philippines (PH)   | PhilSys Number (PSN) and PhilSys Card Number (PCN)         | PSN 12 digits, random; PCN 16 digits, the tokenised public form             | unknown                                                    | 116      | `pilipinas-philsys-number`                            |
| P1       | India (IN)         | Permanent Account Number (PAN), स्थायी खाता संख्या         | 10: 5 letters, 4 digits, 1 letter; 4th letter is the holder type            | letter, algorithm undocumented                             | 1,450    | `bharat-permanent-account-number`                     |
| P1       | India (IN)         | Ayushman Bharat Health Account (ABHA) number               | 14 digits, shown as XX-XXXX-XXXX-XXXX                                       | unknown (claimed, unpublished)                             | 1,450    | `bharat-ayushman-bharat-health-account`               |
| P1       | Indonesia (ID)     | BPJS Kesehatan participant number (Nomor Kartu JKN)        | 13 digits, one per person for life                                          | unknown                                                    | 284      | `indonesia-nomor-peserta-bpjs-kesehatan`              |
| P1       | Algeria (DZ)       | Numéro d'identification national (NIN), رقم التعريف الوطني | 18 digits                                                                   | unknown                                                    | 47       | `al-jazair-raqm-al-taarif-al-watani`                  |
| P1       | Sudan (SD)         | National Number, الرقم الوطني                              | 11 digits, unique and unrepeatable                                          | unknown                                                    | 50       | `as-sudan-al-raqm-al-watani`                          |
| P1       | Iraq (IQ)          | Unified National Card number, البطاقة الوطنية الموحدة      | 12 digits                                                                   | unknown                                                    | 46       | `al-iraq-al-bitaqa-al-wataniyya-al-muwahhada`         |
| P1       | Libya (LY)         | National Number, الرقم الوطني                              | 12 digits: sex (1 or 2), birth year (4), serial (6), check (1)              | 1 digit, algorithm not published                           | 7        | `libya-al-raqm-al-watani`                             |
| P1       | Rwanda (RW)        | National Identity Number (NIN), indangamuntu               | 16 digits: type, birth year, sex, 7-digit serial, issue count, 2 hash       | 2 hash digits, algorithm kept secret                       | 14       | `rwanda-indangamuntu`                                 |
| P1       | Tanzania (TZ)      | National Identification Number (NIN), NIDA                 | 20 digits                                                                   | unknown                                                    | 69       | `tanzania-namba-ya-utambulisho-wa-taifa`              |
| P1       | Kenya (KE)         | Maisha Namba (Unique Personal Identifier)                  | 9 digits, random; legacy ID numbers 8 digits or fewer stay valid            | none known                                                 | 56       | `kenya-maisha-namba`                                  |
| P1       | Kenya (KE)         | KRA Personal Identification Number (PIN)                   | 11: A (individual) or P, 9 digits, a letter                                 | unknown                                                    | 56       | `kenya-kra-personal-identification-number`            |
| P1       | Nepal (NP)         | National Identity Number, राष्ट्रिय परिचय नम्बर            | 10 digits, random, unchanged on card replacement                            | unknown                                                    | 30       | `nepal-rashtriya-parichaya-nambar`                    |
| P1       | Côte d'Ivoire (CI) | Numéro national d'identification (NNI)                     | 11 characters (ONECI says "alphanumeric code of 11 digits")                 | unknown                                                    | 32       | `cote-d-ivoire-numero-national-d-identification`      |
| P1       | Mongolia (MN)      | Registration number, регистрийн дугаар                     | 2 Cyrillic letters and 8 digits; the digits give birth date and sex         | unknown                                                    | 3.5      | `mongol-uls-registriin-dugaar`                        |
| P1       | Georgia (GE)       | Personal number, პირადი ნომერი                             | 11 digits: 2 office code, then serial; leading zero allowed                 | unknown                                                    | 3.8      | `sakartvelo-piradi-nomeri`                            |
| P2       | Uganda (UG)        | National Identification Number (NIN), NIRA                 | 14 alphanumeric; community reports C, then M, F or R, then 12               | none published                                             | 50       | `uganda-national-identification-number`               |
| P2       | Somalia (SO)       | National Identification Number (NIN), NIRA                 | 11 digits, random                                                           | unknown                                                    | 19       | `soomaaliya-lambarka-aqoonsiga-qaranka`               |
| P2       | Senegal (SN)       | ECOWAS biometric identity card number                      | 17 digits incl. sex and region; separate 13-digit NIN for elections         | one source says yes, unconfirmed                           | 19       | `senegal-numero-d-identification-national`            |
| P2       | Jordan (JO)        | National Number, الرقم الوطني                              | 10 digits                                                                   | unknown                                                    | 12       | `al-urdun-al-raqm-al-watani`                          |
| P2       | Kuwait (KW)        | Civil ID number, الرقم المدني                              | 12 digits; reported century, YYMMDD, serial, check                          | weighted mod 11 (2,1,6,3,7,9,10,5,8,4,2), secondary only   | 4.9      | `al-kuwayt-al-raqm-al-madani`                         |
| P2       | Qatar (QA)         | Qatar ID (QID) number                                      | 11 digits: century (2 or 3), birth year (2), ISO 3166 numeric (3), 5 serial | unknown                                                    | 3.0      | `qatar-raqm-al-bitaqa-al-shakhsiyya`                  |
| P2       | Botswana (BW)      | Omang number                                               | 9 digits; 5th digit 1 (male) or 2 (female)                                  | unknown                                                    | 2.5      | `botswana-omang`                                      |
| P2       | Zimbabwe (ZW)      | National registration number                               | 12: 2 digits, 6 or 7 digits, check letter, 2 digits                         | mod 23 to a letter, secondary only; letter table contested | 17       | `zimbabwe-national-registration-number`               |
| P2       | Zambia (ZM)        | National Registration Card (NRC) number                    | NNNNNN/NN/N                                                                 | unknown                                                    | 21       | `zambia-national-registration-card-number`            |
| P2       | Angola (AO)        | Bilhete de Identidade number                               | 14 alphanumeric (law); reported 9 digits, 2-letter province, 3 digits       | unknown                                                    | 38       | `angola-bilhete-de-identidade`                        |
| P2       | Afghanistan (AF)   | Electronic Tazkira number                                  | 13 digits (e-Tazkira only; paper Tazkira numbers are registry places)       | unknown                                                    | 43       | `afghanistan-e-tazkira`                               |
| P2       | Azerbaijan (AZ)    | FİN (personal identification code)                         | 7 characters, letters and digits                                            | unknown                                                    | 10       | `azerbaycan-ferdi-identifikasiya-nomresi`             |
| P2       | Azerbaijan (AZ)    | VÖEN, taxpayer number (individuals and companies)          | 10 digits: 2 region, 6 serial, check, 1 (company) or 2 (person)             | weighted mod 11 (4,1,8,6,2,7,5,3), library                 | 10       | `azerbaycan-voen`                                     |
| P2       | Kyrgyzstan (KG)    | Personal identification number (ПИН)                       | 14 digits; reported sex, DDMMYYYY, registration digit, serial, check        | not published                                              | 7        | `kyrgyzstan-zheke-identifikatsiyalyk-nomer`           |
| P2       | Mozambique (MZ)    | NUIT, tax number                                           | 9 digits: entity type, 7 serial, check                                      | yes, in python-stdnum; primary source not read             | 35       | `mocambique-numero-unico-de-identificacao-tributaria` |
| P2       | Guinea (GN)        | NIFp, permanent tax number                                 | 9 digits, written in groups of three                                        | yes, specified by the tax office (DGI)                     | 15       | `guinee-numero-d-identification-fiscale-permanent`    |
| P3       | Bhutan (BT)        | Citizenship Identity (CID) number                          | 11 digits from district, block and serial                                   | unknown                                                    | 0.8      | `druk-yul-citizenship-identity-number`                |
| P3       | Armenia (AM)       | Public Services Number (ՀԾՀ)                               | 10 digits; reported sex, birth date, 3 serial, check                        | unknown                                                    | 3.0      | `hayastan-hanrayin-tsarayutyunneri-hamaranish`        |
| P3       | Bahrain (BH)       | Personal Number (formerly CPR)                             | 9 digits, YYMMNNNNC for most holders                                        | exists, weighting not published                            | 1.6      | `al-bahrain-al-raqm-al-shakhsi`                       |
| P3       | Yemen (YE)         | National ID number                                         | 11 digits: governorate, office, sex                                         | unknown                                                    | 41       | `al-yaman-al-raqm-al-watani`                          |
| P3       | Myanmar (MM)       | National Registration Card (NRC) number                    | state/township(type)serial, such as 12/XXXXXX(N)123456                      | none                                                       | 55       | (see the sensitivity note before any slug)            |
| P3       | Macau (MO)         | Resident Identity Card (BIR) number                        | 8 digits written XXXXXXX(X)                                                 | not published                                              | 0.7      | `macau-bilhete-de-identidade-de-residente`            |
| P3       | Brunei (BN)        | Identity card (IC) number                                  | 8 digits written NN-NNNNNN; prefix gives card colour (status)               | unknown                                                    | 0.5      | `brunei-kad-pengenalan`                               |
| P3       | Namibia (NA)       | Unique identification number                               | 11 digits, built from the birth date (layout unknown)                       | unknown                                                    | 3.0      | `namibia-identity-number`                             |
| P3       | Cameroon (CM)      | Numéro d'identifiant unique (NIU), tax                     | sources give 12, 13, 14 or 15 characters; P (person) or M (company)         | unknown                                                    | 29       | `cameroun-numero-d-identifiant-unique`                |
| P3       | Mozambique (MZ)    | Bilhete de Identidade number                               | 13 characters; 12 digits and a letter, or 13 digits                         | unknown                                                    | 35       | `mocambique-bilhete-de-identidade`                    |
| P3       | Nigeria (NG)       | Bank Verification Number (BVN)                             | 11 digits                                                                   | none published                                             | 233      | `nigeria-bank-verification-number`                    |
| P3       | Ghana (GH)         | NHIS membership number                                     | 8 digits                                                                    | unknown                                                    | 34       | `ghana-national-health-insurance-membership-number`   |

### Deferred or declined

| Country (ISO)                                   | Identifier                                           | Why                                                                                                                      |
| ----------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Democratic Republic of the Congo (CD)           | ONIP national identification number                  | Enrolment begins December 2026; no format published yet. Revisit in 2027.                                                |
| Morocco (MA)                                    | CNIE number                                          | World Bank gives 2 + 6 + 2 characters; the letter and digit pattern is unconfirmed.                                      |
| Tunisia (TN)                                    | CIN number                                           | 8 digits, sequential by region (World Bank ID4D), but the bank notes that some people share a number: not an identifier. |
| Cambodia (KH)                                   | National ID card number                              | Only a vendor example (9 digits and a check digit); the 2024 sub-decree adds a personal code of unknown length.          |
| Laos (LA)                                       | National ID card number                              | Sources give 8 or 12 digits; a new card was reported in late 2025.                                                       |
| Tajikistan, Turkmenistan (TJ, TM)               | Personal number                                      | Only a community source (Tajikistan, 10 digits); nothing found for Turkmenistan.                                         |
| Lebanon (LB)                                    | Identity card number                                 | 12 characters, numeric or alphanumeric by source.                                                                        |
| Maldives (MV), Madagascar (MG), Liberia (LR)    | National ID number                                   | No source states a format.                                                                                               |
| Malawi (MW)                                     | National ID number                                   | The 2015 regulations leave the format to the Director.                                                                   |
| Sierra Leone (SL)                               | National Identification Number                       | News says 11 digits, another says letters and numbers; no NCRA specification.                                            |
| Kenya (KE)                                      | Social Health Authority number                       | SHA has published no format; the national ID number is used in practice.                                                 |
| Viet Nam (VN)                                   | Social insurance code (mã số BHXH)                   | Replaced by the citizen ID number from 2025-08-01 (Vietnam Social Security), which Lily already covers.                  |
| Ethiopia (ET)                                   | Fayda alias number (FAN)                             | Lily covers the 12-digit FIN; no official source defines the FAN's length.                                               |
| Algeria, Morocco, Tunisia, Senegal, Oman, Egypt | Business tax numbers (NIF, ICE, MF, NINEA, VAT, TRN) | Mainly business identifiers; out of scope for a personal identifier unless a person-facing form needs them.              |

## Notes per identifier

### Philippines: PhilSys Number

The PhilSys Act of 2018 (Republic Act 11055) set up the system. The PSN is a random, permanent 12-digit number printed only
in microprint on the back of the card; the PCN, 16 digits, is the tokenised public version on the front, and the
Philippine Statistics Authority asks people to use the PCN in transactions. One business guide calls the PCN
alphanumeric; the PSA says digits. Sensitive: the PSN "is meant to be confidential; it is only disclosed when required by
law". A component should take the PCN by default and say so. Sources:
[Wikipedia, Philippine national identity card](https://en.wikipedia.org/wiki/Philippine_national_identity_card)
(secondary, citing the PSA); [PNA, "Gov't assures PhilID data secured"](https://www.pna.gov.ph/articles/1141925)
(official news agency).

### India: PAN and ABHA

PAN: 5 letters, 4 digits, 1 letter; the 4th letter is the holder type (P for an individual), the 5th the first letter of
the surname for an individual; the last is a check letter by an undocumented algorithm. Sources:
[Income Tax Department tutorial](<https://incometaxindia.gov.in/tutorials/1.permanent%20account%20number%20(pan).pdf>)
(official, as cited by python-stdnum), [stdnum/in\_/pan.py](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/in_/pan.py)
(library). ABHA: "a unique 14 digit number used to link all the health records of a person"
([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2017129), official). No public check-digit specification.
India's EPIC voter number (3 letters, 6 digits, a Luhn digit, per python-stdnum) and the Aadhaar Virtual ID (16
digits, Verhoeff, per [UIDAI](https://uidai.gov.in/en/contact-support/have-any-question/284-faqs/aadhaar-online-services/virtual-id-vid.html))
are further candidates; the VID is the privacy-preserving form of Aadhaar and could be an option on the existing
`bharat-aadhaar` components rather than a new type.

### Indonesia: BPJS Kesehatan participant number

13 digits, one number per participant for life, generated by the system, per BPJS Kesehatan Directors' Regulation 68 of
2021 as reported by [Tempo](https://www.tempo.co/ekonomi/8-cara-cek-nomor-bpjs-kesehatan-pakai-nik-dengan-mudah--1204786)
(secondary, citing the regulation). Distinct from the 16-digit NIK that Lily covers. A health identifier, like NHS
numbers: a good fit for Lily's clinical users.

### Algeria: NIN

18 digits, from Executive Decree 10-210 of 16 September 2010 according to a secondary source; another cites a 2017
decree. Printed on the biometric ID card, passport and birth extract 12S. Confirm the decree on joradp.dz before
implementing. Sources: [Wikimonde](<https://wikimonde.com/article/Num%C3%A9ro_d'identification_national_(Alg%C3%A9rie)>)
(secondary), [Consulate of Algeria in Pontoise](https://consulat-pontoise-algerie.fr/votre-carte-nationale-didentite-biometrique-est-elle-prete/)
(official, consular).

### Sudan: National Number

The Civil Registry Act 2011 defines it: "The national number consists of (11) digits", and it is "a unique and
unrepeatable number" given at registration. Source:
[Civil Registry Act 2011, English text](http://citizenshiprightsafrica.org/wp-content/uploads/2011/01/Sudan-Civil-Registration-Act-2011-EN.pdf)
(official text, hosted by Citizenship Rights in Africa); [Landinfo, 2023](https://landinfo.no/wp-content/uploads/2023/03/Report-Sudan-Civil-Registration-ID-documents-and-passports-03032023.pdf)
(institutional). Sensitive: displaced people's documents during the current conflict.

### Iraq: Unified National Card

12 digits; the card also carries a 9-character access number for the chip. Sources:
[UK Home Office country note, October 2025](https://www.gov.uk/government/publications/iraq-country-policy-and-information-notes/country-policy-and-information-note-internal-relocation-civil-documentation-and-returns-iraq-october-2025-accessible)
(institutional), [Wikipedia](https://en.wikipedia.org/wiki/Iraq_National_Card) (secondary). No check digit stated.

### Libya: National Number

Law No. 8 of 2014, Article 2: twelve digits; digit 1 is sex (1 male, 2 female); digits 2 to 5 the birth year; 6 to 11
the serial within that year and sex; digit 12 "shall be used to check the national number". The algorithm is not in the
law. Landinfo (2014) says numbers issued in practice may not follow this, so test against real numbers before validating
the structure. Source: [Law No. 8 of 2014](https://security-legislation.ly/latest-laws/law-no-8-of-2014-on-the-national-id-number/)
(official text, DCAF database); [Landinfo, 2014](https://landinfo.no/wp-content/uploads/2018/03/Libya-Nationality-Registration-and-Documents-19122014.pdf)
(institutional). Sensitive: sex digit.

### Rwanda: National Identity Number

The World Bank ID4D diagnostic: 16 digits, coding gender, year of birth and a production-control count, with a 7-digit
serial; "two hash digits at the end to check for validity", and "the hashing algorithm is kept secret". Only the first
13 digits are fixed for life; the last three change on reissue. A Lily input can check the length and structure, never
the hash. Community sources give digit 1 as 1 citizen, 2 refugee, 3 foreigner, and the sex digit as 8 male, 7 female.
Source: [World Bank ID4D Country Diagnostic: Rwanda (2019)](https://documents1.worldbank.org/curated/en/257581546882856591/pdf/128624-REVISED-PUBLIC-Rwanda-ID4D-Diagnostic-01042019.pdf)
(institutional; 6.2 million cards issued by 2015). Sensitive: refugee or foreigner status and sex digits.

### Tanzania: NIN

20 digits, issued by NIDA. A birth-date prefix (YYYYMMDD) and an 8-5-5-2 grouping appear only in vendor blogs; do not
build them in until NIDA confirms. Sources: [NIDA presentation, ID4Africa 2018](https://www.id4africa.com/2018_event/Presentations/PS2/1-2-2_Tanzania_Alphonce_Malibiche.pdf)
(official), [CIS digital ID case study, 2021](https://digitalid.design/RIA%20docs/CIS_DigitalID_RIA_Tanzania_31.10.21.pdf)
(institutional).

### Kenya: Maisha Namba and KRA PIN

The NRB's FAQ says the current ID number is kept and becomes the Maisha Namba, which also serves as the birth
certificate number and the KRA and NSSF reference. ID4Africa 2024 gives a 9-digit Unique Personal Identifier; one vendor
says 14 digits (an outlier). KRA PIN: 11 characters, A (individual) or P (non-individual), 9 digits, a letter; no public
check algorithm. Sources: [NRB FAQ](https://usajili.go.ke/sites/default/files/2024-12/NRB%20-%20FREQUENTLY%20ASKED%20QUESTIONS.pdf)
(official), [Kenya at ID4Africa 2024](https://id4africa.com/2024/ps1/PS1-2-Kenya-Final.pdf) (official presentation),
[KRA, about PIN](https://www.kra.go.ke/individual/individual-pin-registration/learn-about-pin/about-pin) (official, as cited
by [stdnum/ke/pin.py](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ke/pin.py)).
If the Maisha Namba replaces the KRA PIN for people, one component may serve both; decide with Kenyan sources.

### Nepal: National Identity Number

A random, non-repeating 10-digit number generated by the National Identity Management Information System, kept when a
card is replaced; issued by the Department of National ID and Civil Registration. Sources are a law firm's guide and
blogs; DoNIDCR's site did not appear in results. Sources: [One Sphere Law](https://onespherelaw.com/publications/national-id-nid-registration-in-nepal)
(secondary), [Wikipedia](<https://en.wikipedia.org/wiki/National_Identity_Card_(Nepal)>) (no length given).

### Côte d'Ivoire: NNI

ONECI: "code alphanumérique de 11 chiffres", given free at birth, at identification and at the border; since 2025-09-09
the only identifier ONECI accepts for an ID card. About 11 million people had one by late 2026 (ONECI's director
general, reported by Digital Mag). The character set is ambiguous in ONECI's own words. Source:
[ONECI](https://www.oneci.ci/actualites/1677572836) (official).

### Mongolia: registration number

The Law on Civil State Registration describes a unique code of 2 letters and 8 digits that specifies the date of birth
and sex; forms show the letters as Cyrillic. A separate 12-digit number exists for people registered by fingerprint; do
not confuse them. The law's page at legalinfo.mn refused the fetch (HTTP 403); the text is from search results and the
[Legislationline English translation](https://legislationline.org/sites/default/files/documents/36/MONG_law%20on%20civil%20state%20registration.pdf)
(official text, translated). Sensitive: birth date and sex.

### Georgia: personal number

11 digits; a 2011 Ministry of Justice order gives the first two digits as the assigning territorial office (01 to 99)
and the last six as a serial. Leading zeros occur. For citizens it is also the tax number. Sources: search results quoting
the order, [Wikipedia](https://en.wikipedia.org/wiki/National_identification_number) (secondary); developer reports
([identique/idnumbers#292](https://github.com/identique/idnumbers/issues/292)) show validators wrongly accepted 9 digits.

### Uganda, Somalia, Senegal, Jordan, Kuwait, Qatar, Botswana, Zimbabwe, Zambia, Angola

- **Uganda**: 14 characters is widely reported; the C + M/F/R pattern is a community guess, and NIRA has published no
  check digit ([Trinsic docs](https://docs.trinsic.id/docs/uganda-nid-match-2), secondary).
- **Somalia**: NIRA issues a random, permanent 11-digit number ([NIRA principles](https://www.nira.gov.so/nira-principles),
  official). Puntland does not recognise the system.
- **Senegal**: Decree 2016-1536 sets a 17-digit card number with a sex digit (1 male, 2 female) and two region digits
  ([DGE](https://dge.sn/decret-n-2016-1536-du-29-septembre-2016-portant-application-de-la-loi-n-2016-09-du-14-mars-2016-instituant-une-carte-didentite-biometrique-cedeao-publie-au-jors-n-6965-du-5/),
  official). The 13-digit NIN for elections is a different number.
- **Jordan**: a 10-digit national number, issued by the Civil Status and Passports Department
  ([Jordan e-government portal](https://portal.jordan.gov.jo/wps/wcm/connect/gov/egov/home+citizen/services+for+citizens/most+used+services/issuance+of+the+national+number),
  official; length from [Privacy International](https://privacyinternational.org/state-privacy/1004/state-privacy-jordan/)).
  Sensitive: whether someone holds a national number reflects citizenship status.
- **Kuwait**: 12 digits; the weighted mod-11 check is from developer sources only
  ([presidio-gulf](https://github.com/AbdAlrahmanAlQaroot/presidio-gulf)); PACI publishes no specification.
- **Qatar**: 11 digits with an ISO 3166 numeric nationality code in digits 4 to 6
  ([Microsoft Purview definition](https://learn.microsoft.com/en-us/purview/sit-defn-qatari-id-card-number), library).
  Sensitive: nationality in the number.
- **Botswana**: 9 digits, the 5th 1 for male and 2 for female ([IRB Canada](https://www.irb-cisr.gc.ca/en/country-information/rir/Pages/index.aspx?doc=453931),
  institutional). The digit is sex recorded at registration; the High Court ordered a change in 2017.
- **Zimbabwe**: mod 23 over the office code and serial, mapped to a letter; the letter table differs between sources
  ([identique/idnumbers#398](https://github.com/identique/idnumbers/pull/398), secondary). No Registrar General specification.
- **Zambia**: NNNNNN/NN/N, as the Zambia Revenue Authority's search accepts it; Statutory Instrument 34 of 2019 does not
  define the layout ([SI 34 of 2019](https://media.zambialii.org/media/legislation/41925/source_file/2be92244b2f8054c/zm-act-si-2019-34-publication-document.pdf), official).
- **Angola**: Lei 17/96 fixes 14 alphanumeric elements ([Angolex](https://www.angolex.com/paginas/leis/lei-do-bilhete-de-identidade-nacional-17a-96a.html),
  official text); the 9 + 2-letter province + 3 layout is secondary. A citizen's tax number (NIF) is the BI number.

### Afghanistan and Myanmar: high-risk identifiers

- **Afghanistan**: the e-Tazkira carries a 13-digit number; paper Tazkira numbers point to a registry volume and page, not
  a person ([Landinfo, 2019](https://landinfo.no/wp-content/uploads/2019/08/Afghanistan-Tazkera-passports-and-other-ID-documents-22052019-final.pdf),
  institutional). The database is held by the de facto authorities; a component must not encourage collection.
- **Myanmar**: the NRC number includes a citizenship category letter in brackets (N for full citizen, others for
  associate or naturalised citizens); every source found is a developer library. Rendering the category can expose
  someone's status, and Myanmar's citizenship law is the basis of documented persecution. Do not propose a component
  until a maintainer decides how, or whether, Lily shows that category.

### Library-only tax numbers with a check digit

Azerbaijan VÖEN (weights 4,1,8,6,2,7,5,3, mod 11; tenth digit 1 company, 2 person), Guinea NIFp (9 digits, check digit
specified in the [DGI cahier des charges](https://dgi.gov.gn/wp-content/uploads/2022/09/N%C2%B0-12-Cahier-de-Charges-NIF-p.pdf)),
Mozambique NUIT (9 digits, check digit) and Ghana's TIN (P00 prefix for individuals not eligible for a Ghana Card PIN,
mod 11 with X) are implemented in python-stdnum with their sources in each module docstring
([az](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/az/voen.py),
[gn](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gn/nifp.py),
[mz](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mz/nuit.py),
[gh](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gh/tin.py)). Read each primary source before an
algorithm enters `shared/identifiers.ts` (P43-T4).

## Cross-cutting findings

- **Digits in other scripts.** Arabic-script and Devanagari forms show numbers in Eastern Arabic (٠١٢), Persian (۰۱۲) or
  Devanagari (०१२) digits; python-stdnum's Egyptian tax module accepts them. Lily's identifier inputs, and the
  validation of P43-T4, should decide whether they accept these and store ASCII digits, which is a mapping and not a
  correction. This touches existing Arabic-script and Indian identifiers too.
- **Sex and status digits.** Libya, Rwanda, Botswana, Mongolia, Senegal and Kyrgyzstan encode sex; Rwanda and Myanmar
  encode citizenship or refugee status; Qatar encodes nationality. A `-view` component shows the number, never a
  decoded sex or status.
- **Secret or unpublished check digits.** Rwanda keeps its hash secret; Bahrain, Kyrgyzstan, Macau and India's PAN
  publish none. Under the P43-T4 decision these inputs check length and structure only, and say so in their
  `AGENTS.md`.
- **Health identifiers.** India's ABHA, Indonesia's BPJS Kesehatan and Ghana's NHIS number are health-system numbers,
  the family Lily started with (NHS, CHI, IHI, NHI). They serve Lily's clinical adopters directly.
- **Africa remains thin.** Even with every P1 and P2 candidate, Central Africa gets one country (Angola) and Cameroon and
  the Democratic Republic of the Congo wait for published formats.

## Sources consulted

All read 2026-12-17. Besides those linked above: [python-stdnum module list](https://github.com/arthurdejong/python-stdnum/tree/master/stdnum)
(library), [World Bank ID4D diagnostics](https://id4d.worldbank.org/) for Morocco, Tunisia and Botswana (institutional),
[UNICEF, Bhutan CRVS case study](https://www.unicef.org/media/147176/file/Bhutan.pdf) (institutional),
[UN World Population Prospects 2024](https://population.un.org/wpp/). Refused: legalinfo.mn (HTTP 403);
arthurdejong.org's format list (HTTP 404, read from GitHub instead).
