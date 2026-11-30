import { Geist, Geist_Mono, Noto_Serif, Public_Sans } from "next/font/google";
import "./globals.css";
import { getShopInfo } from "@/lib/shopify";
import { getServerCart } from "@/lib/cart";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

export async function generateMetadata() {
  try {
    const shop = await getShopInfo();
    return {
      title: {
        default: shop.name || "Storefront",
        template: `%s | ${shop.name || "Storefront"}`,
      },
      description:
        shop.description ||
        "Modern headless Shopify storefront built with Next.js and shadcn/ui.",
    };
  } catch {
    return {
      title: "Storefront",
      description:
        "Modern headless Shopify storefront built with Next.js and shadcn/ui.",
    };
  }
}

export default async function RootLayout({ children }) {
  const [shopResult, cartResult] = await Promise.allSettled([
    getShopInfo(),
    getServerCart(),
  ]);

  const shop =
    shopResult.status === "fulfilled"
      ? shopResult.value
      : { name: "Storefront", description: "" };
  const initialCart =
    cartResult.status === "fulfilled" ? cartResult.value : null;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerif.variable} ${publicSans.variable} h-full antialiased`}
    >
      <body className="storefront-canvas flex min-h-full flex-col">
        <CartProvider initialCart={initialCart}>
          <SiteHeader shopName={shop.name} />
          <main className="flex-1">{children}</main>
          <SiteFooter
            shopName={shop.name}
            shopDescription={shop.description}
          />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
