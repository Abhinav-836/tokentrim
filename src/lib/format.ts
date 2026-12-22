const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Dollars: cents below $100, whole dollars above, so small bills don't round to nothing. */
export function money(value: number): string {
  return Math.abs(value) < 100 ? cents.format(value) : whole.format(value);
}

export function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}
