import type { Metadata } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

// 제목·이름·버튼용 둥근 글꼴 (굵기 400 하나뿐)
const jua = Jua({
  weight: "400",
  variable: "--font-jua",
  display: "swap",
  preload: false, // 한글 글꼴은 미리 불러올 묶음(subset)을 고를 수 없어서 끈다
});

// 본문용 글꼴
const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "AI 우리반 방명록",
  description: "우리 반 친구들이 한마디씩 남기는 방명록",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} ${notoSansKr.variable}`}>
      <body>{children}</body>
    </html>
  );
}
