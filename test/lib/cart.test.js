import { describe, expect, it, vi } from "vitest";

const mockCookies = vi.fn();
const mockGetCart = vi.fn();

vi.mock("next/headers", () => ({
  cookies: () => mockCookies(),
}));

vi.mock("@/lib/shopify", () => ({
  getCart: (...args) => mockGetCart(...args),
}));

import { CART_COOKIE_NAME, getServerCart } from "@/lib/cart";
import { GET } from "@/app/api/cart/route";

describe("getServerCart & /api/cart", () => {
  it("returns null when no cart cookie exists", async () => {
    mockCookies.mockResolvedValue({ get: () => undefined });
    expect(await getServerCart()).toBeNull();
    expect(mockGetCart).not.toHaveBeenCalled();
  });

  it("returns cart when cookie exists and getCart resolves", async () => {
    const fakeCart = { id: "cart-123", totalQuantity: 2, lines: [] };
    mockCookies.mockResolvedValue({
      get: (name) => (name === CART_COOKIE_NAME ? { value: "cart-123" } : undefined),
    });
    mockGetCart.mockResolvedValue(fakeCart);

    expect(await getServerCart()).toEqual(fakeCart);
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store, private");
    expect(await response.json()).toEqual({ cart: fakeCart });
  });

  it("returns null when getCart throws", async () => {
    mockCookies.mockResolvedValue({
      get: () => ({ value: "broken-cart" }),
    });
    mockGetCart.mockRejectedValue(new Error("Network error"));
    expect(await getServerCart()).toBeNull();
  });
});
