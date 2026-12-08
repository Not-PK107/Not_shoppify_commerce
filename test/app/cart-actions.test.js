import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockCookieStore, mockShopify } = vi.hoisted(() => ({
  mockCookieStore: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  },
  mockShopify: {
    addToCart: vi.fn(),
    createCart: vi.fn(),
    updateCartLines: vi.fn(),
    removeFromCart: vi.fn(),
  },
}));

vi.mock("next/headers", () => ({
  cookies: async () => mockCookieStore,
}));

vi.mock("@/lib/shopify", () => mockShopify);

import {
  addItemAction,
  removeItemAction,
  updateItemQuantityAction,
} from "@/app/actions/cart";
import { CART_COOKIE_NAME } from "@/lib/cart";

describe("cart server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("addItemAction", () => {
    it("rejects missing merchandiseId", async () => {
      const res = await addItemAction({ merchandiseId: "" });
      expect(res).toEqual({
        ok: false,
        error: "Please select a product variant.",
      });
    });

    it("creates a new cart and sets cookie when no cart cookie exists", async () => {
      mockCookieStore.get.mockReturnValue(undefined);
      const newCart = { id: "cart-new", totalQuantity: 1, lines: [] };
      mockShopify.createCart.mockResolvedValue(newCart);

      const res = await addItemAction({ merchandiseId: "v1", quantity: 150 });
      expect(mockShopify.createCart).toHaveBeenCalledWith([
        { merchandiseId: "v1", quantity: 99 },
      ]);
      expect(mockCookieStore.set).toHaveBeenCalledWith(
        CART_COOKIE_NAME,
        "cart-new",
        expect.objectContaining({ httpOnly: true, path: "/" })
      );
      expect(res).toEqual({ ok: true, cart: newCart });
    });

    it("recreates cart only when existing cart is expired/not found", async () => {
      mockCookieStore.get.mockReturnValue({ value: "old-cart" });
      const notFoundErr = Object.assign(new Error("Cart does not exist"), {
        isCartNotFound: true,
      });
      mockShopify.addToCart.mockRejectedValue(notFoundErr);
      const newCart = { id: "cart-fresh", totalQuantity: 1, lines: [] };
      mockShopify.createCart.mockResolvedValue(newCart);

      const res = await addItemAction({ merchandiseId: "v1", quantity: 0 });
      expect(mockCookieStore.delete).toHaveBeenCalledWith(CART_COOKIE_NAME);
      expect(mockShopify.createCart).toHaveBeenCalledWith([
        { merchandiseId: "v1", quantity: 1 },
      ]);
      expect(res).toEqual({ ok: true, cart: newCart });
    });

    it("does NOT wipe existing cart on inventory/validation error", async () => {
      mockCookieStore.get.mockReturnValue({ value: "existing-cart" });
      const stockErr = Object.assign(new Error("Only 2 available"), {
        isCartNotFound: false,
      });
      mockShopify.addToCart.mockRejectedValue(stockErr);

      const res = await addItemAction({ merchandiseId: "v1", quantity: 5 });
      expect(mockShopify.createCart).not.toHaveBeenCalled();
      expect(mockCookieStore.delete).not.toHaveBeenCalled();
      expect(res).toEqual({ ok: false, error: "Only 2 available" });
    });
  });

  describe("updateItemQuantityAction", () => {
    it("validates lineId, quantity, and missing cart session", async () => {
      expect(await updateItemQuantityAction({ lineId: "", quantity: 1 })).toEqual({
        ok: false,
        error: "Invalid cart item.",
      });
      expect(
        await updateItemQuantityAction({ lineId: "l1", quantity: "abc" })
      ).toEqual({
        ok: false,
        error: "Invalid quantity.",
      });

      mockCookieStore.get.mockReturnValue(undefined);
      expect(
        await updateItemQuantityAction({ lineId: "l1", quantity: 2 })
      ).toEqual({
        ok: false,
        error: "Your cart session has expired.",
      });
    });

    it("updates line quantity or removes when <= 0", async () => {
      mockCookieStore.get.mockReturnValue({ value: "cart-1" });
      const updated = { id: "cart-1", totalQuantity: 3, lines: [] };
      mockShopify.updateCartLines.mockResolvedValue(updated);

      expect(
        await updateItemQuantityAction({ lineId: "l1", quantity: 3 })
      ).toEqual({ ok: true, cart: updated });
      expect(mockShopify.updateCartLines).toHaveBeenCalledWith("cart-1", [
        { id: "l1", quantity: 3 },
      ]);

      mockShopify.removeFromCart.mockResolvedValue(null);
      expect(
        await updateItemQuantityAction({ lineId: "l1", quantity: 0 })
      ).toEqual({ ok: true, cart: null });
      expect(mockCookieStore.delete).toHaveBeenCalledWith(CART_COOKIE_NAME);
    });

    it("deletes stale cookie if Shopify reports cart not found", async () => {
      mockCookieStore.get.mockReturnValue({ value: "expired-cart" });
      mockShopify.updateCartLines.mockRejectedValue(
        Object.assign(new Error("Cart expired"), { isCartNotFound: true })
      );

      const res = await updateItemQuantityAction({ lineId: "l1", quantity: 2 });
      expect(mockCookieStore.delete).toHaveBeenCalledWith(CART_COOKIE_NAME);
      expect(res).toEqual({ ok: true, cart: null });
    });
  });

  describe("removeItemAction", () => {
    it("handles missing lineId, missing session, and cart-not-found cleanup", async () => {
      expect(await removeItemAction({ lineId: "" })).toEqual({
        ok: false,
        error: "Invalid cart item.",
      });

      mockCookieStore.get.mockReturnValue(undefined);
      expect(await removeItemAction({ lineId: "l1" })).toEqual({
        ok: false,
        error: "Your cart session has expired.",
      });

      mockCookieStore.get.mockReturnValue({ value: "expired-cart" });
      mockShopify.removeFromCart.mockRejectedValue(
        Object.assign(new Error("Not found"), { isCartNotFound: true })
      );
      expect(await removeItemAction({ lineId: "l1" })).toEqual({
        ok: true,
        cart: null,
      });
      expect(mockCookieStore.delete).toHaveBeenCalledWith(CART_COOKIE_NAME);
    });
  });
});
