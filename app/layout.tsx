import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "form&oak — Мебель на заказ в Павлодаре",
  description:
    "Мебельная мастерская в Павлодаре. Подберите кухню, шкаф или мебель для бизнеса по размерам помещения и отправьте проект на расчёт.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f7f7f2" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
