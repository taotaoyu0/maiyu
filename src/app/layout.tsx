import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CartProvider } from "@/components/cart-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MAIYU | Wheat Straw Art Studio",
    template: "%s | MAIYU",
  },
  description: "Custom wheat straw artwork, handcrafted in China and delivered worldwide.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <SiteHeader />
          <div className="site-content">{children}</div>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
