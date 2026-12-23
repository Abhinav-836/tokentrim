export const SPEND_BANDS = ['Under $100', '$100 to $1,000', '$1,000 to $10,000', 'Over $10,000'] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];
