import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "こども霞が関見学デー プログラム検索",
  description:
    "令和8年度こども霞が関見学デーの426プログラムを、キーワードや府省庁、対象、日程、申込方法から探せます。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
