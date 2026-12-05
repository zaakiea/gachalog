import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { WishHeader } from "@/components/layout/wish-header";
import { Providers } from "@/components/providers";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Wish Records Statistics — Pity Count",
    template: "%s · Pity Count",
  },
  description:
    "Lihat statistik dan riwayat wish Genshin Impact. Data tersimpan lokal di browser.",
  applicationName: "Pity Count",
};

export const viewport: Viewport = {
  themeColor: "#050914",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={manrope.variable}>
      <body className="font-sans antialiased">
        <Providers>
          <div className="relative min-h-dvh">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[#e8c57a] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#2c2417]"
            >
              Lewati ke konten
            </a>

            <div
              aria-hidden
              className="warp-backdrop pointer-events-none fixed inset-0 z-0"
            />

            <div className="relative z-10">
              <WishHeader />
              <main id="main-content" className="w-full">
                {children}
              </main>
              <footer className="mx-auto w-full max-w-[1440px] px-4 pb-6 text-center text-[0.6875rem] leading-5 tracking-[0.14em] text-paper-50/30 sm:px-6">
                <p>Pity Count v0.3.0</p>
              </footer>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
