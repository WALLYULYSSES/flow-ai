import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Flow AI - 你的心流状态守护者",
  description: "AI 自适应专注节律，强制锁屏 + 分心检测，进入心流状态",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
