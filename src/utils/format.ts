const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

/** $12,450 (whole dollars). */
export const formatCurrency = (amount: number) => usd.format(amount)

/** 18.6 → "18.6%" */
export const formatPercent = (value: number) => `${value}%`
