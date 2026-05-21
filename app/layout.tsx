import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "디자인 툴 허브",
  description: "디자이너를 위한 시각 변환 도구 모음. 첫 번째 툴: SVG → ASCII 아트.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark h-full antialiased">
      <body className="min-h-full bg-[var(--color-bg)] text-[var(--color-fg)]">
        {children}
      </body>
    </html>
  );
}
