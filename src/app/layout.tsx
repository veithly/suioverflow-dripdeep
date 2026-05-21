import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://suioverflow-dripdeep.veithly.workers.dev"),
  title: "DripDeep — Conditional DCA on DeepBook",
  description:
    "Pick an asset, add one condition, set an amount. One PTB mints a Sui strategy object that fires DeepBook orders only when your condition is true.",
  openGraph: {
    title: "DripDeep — Conditional DCA on DeepBook",
    description:
      "The first no-code, conditional DCA tool on Sui. Fires DeepBook orders only when your condition flips true.",
    images: ["/opengraph-image.png"],
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
