import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";
import { THEME_INIT_SCRIPT } from "@/features/theme";

import { SiteHeader } from "./_components/site-header";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "feedme · 웹 페이지를 Markdown으로",
  description: "웹 페이지 URL을 본문만 담긴 Markdown으로 바꿔 ChatGPT·Claude로 바로 넘깁니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      // The theme script sets the dark class before hydration.
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Toaster>
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pb-16">
            <SiteHeader />
            {children}
          </div>
        </Toaster>
      </body>
    </html>
  );
}
