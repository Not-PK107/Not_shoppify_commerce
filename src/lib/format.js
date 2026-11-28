/**
 * Format a Shopify MoneyV2 object ({ amount, currencyCode }) into a localized currency string.
 */
export function formatMoney(money) {
  if (!money || money.amount === undefined || money.amount === null) {
    return ""
  }

  const numericAmount = Number(money.amount)
  if (Number.isNaN(numericAmount)) {
    return ""
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: money.currencyCode || "USD",
    }).format(numericAmount)
  } catch {
    return `${money.currencyCode || ""} ${numericAmount.toFixed(2)}`.trim()
  }
}

/**
 * Strip HTML tags safely for short excerpts/meta descriptions.
 */
export function stripHtml(html) {
  if (!html) return ""
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}
