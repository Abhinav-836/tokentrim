const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Dollars: cents below $100, whole dollars above, so small bills don't round to nothing. */
export function money(value: number): string {
  return Math.abs(value) < 100 ? cents.format(value) : whole.format(value);
}

export function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

/** Rupees per US dollar: the December 2026 average, rounded. Only ever shown as "about". */
export const RUPEES_PER_DOLLAR = 93;
const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumSignificantDigits: 3 });

/** An approximate rupee amount for a dollar figure, with Indian digit grouping. */
export function rupees(dollars: number): string {
  return rupee.format(dollars * RUPEES_PER_DOLLAR);
}
