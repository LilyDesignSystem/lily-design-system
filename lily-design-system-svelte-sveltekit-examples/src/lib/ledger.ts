// A funding ledger (tasks.md P54-T8). Money is held in minor units (cents, pence) of its own currency and never converted:
// a EUR pledge stays in EUR. Received and outstanding come from the payments, not from a stored balance.

export type Money = { currency: string; minor: number };
export type Pledge = {
    donor: string;
    pledged: Money;
    schedule: string;
    payments: { on: string; amount: Money }[];
};

/**
 * Received and outstanding, in the pledge's own currency, and overpaid when more arrived than was pledged (said, not
 * hidden as a zero). A payment in another currency is a programming error.
 */
export function balance(p: Pledge): { received: Money; outstanding: Money; overpaid?: Money } {
    let received = 0;
    for (const pay of p.payments) {
        if (pay.amount.currency !== p.pledged.currency)
            throw new Error(
                `${p.donor}: a ${pay.amount.currency} payment against a ${p.pledged.currency} pledge`,
            );
        received += pay.amount.minor;
    }
    const currency = p.pledged.currency;
    const left = p.pledged.minor - received;
    return left >= 0
        ? { received: { currency, minor: received }, outstanding: { currency, minor: left } }
        : {
              received: { currency, minor: received },
              outstanding: { currency, minor: 0 },
              overpaid: { currency, minor: -left },
          };
}

/** An amount in its own currency, formatted for a locale; the currency's own number of decimals. */
export function money(m: Money, locale: string): string {
    const format = new Intl.NumberFormat(locale, { style: "currency", currency: m.currency });
    const digits = format.resolvedOptions().maximumFractionDigits as number;
    return format.format(m.minor / 10 ** digits);
}
