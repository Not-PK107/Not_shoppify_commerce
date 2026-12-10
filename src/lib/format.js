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

/**
 * Sanitize user search input before passing it to Shopify's Storefront search query.
 * Strips query operator punctuation and quotes boolean keywords so they match literally.
 */
export function sanitizeSearchQuery(rawQuery) {
  if (!rawQuery || typeof rawQuery !== "string") return ""
  const cleaned = rawQuery
    .replace(/[:()\\"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  if (!cleaned) return ""

  return cleaned
    .split(" ")
    .map((token) => (/^(AND|OR|NOT)$/i.test(token) ? `"${token}"` : token))
    .join(" ")
}

const ALLOWED_HTML_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "code",
  "pre",
  "span",
  "div",
  "hr",
  "a",
])

/**
 * Sanitize Shopify product descriptionHtml for safe rendering.
 * Strips dangerous tags/blocks, event handlers, and unsafe URLs while preserving rich formatting.
 */
export function sanitizeProductHtml(html) {
  if (!html || typeof html !== "string") return ""

  const withoutDangerousBlocks = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select)\b[^>]*>[\s\S]*?<\/\1>/gi,
      ""
    )
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select)\b[^>]*\/?>/gi,
      ""
    )

  return withoutDangerousBlocks.replace(
    /<(\/?)([a-zA-Z0-9]+)\b([^>]*)>/g,
    (_, slash, rawTag, rawAttrs) => {
      const tag = rawTag.toLowerCase()
      if (!ALLOWED_HTML_TAGS.has(tag)) {
        return ""
      }

      if (slash) {
        return tag === "br" || tag === "hr" ? "" : `</${tag}>`
      }

      if (tag === "br" || tag === "hr") {
        return `<${tag} />`
      }

      if (tag === "a") {
        const hrefMatch = rawAttrs.match(
          /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
        )
        const rawHref = (
          hrefMatch?.[1] ??
          hrefMatch?.[2] ??
          hrefMatch?.[3] ??
          ""
        ).trim()
        const isSafeHref = /^(https?:\/\/|mailto:|\/|#)/i.test(rawHref)
        if (isSafeHref) {
          const escapedHref = rawHref.replace(/"/g, "&quot;")
          return `<a href="${escapedHref}" rel="noopener noreferrer">`
        }
        return "<a>"
      }

      return `<${tag}>`
    }
  )
}
