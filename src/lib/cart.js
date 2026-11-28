import "server-only";
import { cookies } from "next/headers";
import { getCart } from "@/lib/shopify";

export const CART_COOKIE_NAME = "shopify_cart_id";

/**
 * Safely retrieve the current visitor's Shopify cart from the httpOnly cookie.
 * Returns null when no cart cookie exists or if the Shopify cart has expired.
 */
export async function getServerCart() {
  const cookieStore = await cookies();
  const cartId = cookieStore.get(CART_COOKIE_NAME)?.value;

  if (!cartId) {
    return null;
  }

  try {
    return await getCart(cartId);
  } catch {
    return null;
  }
}
