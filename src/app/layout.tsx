import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Titlebar from "@/components/Titlebar";
import UpdateModal from "@/components/UpdateModal";

export const metadata: Metadata = {
  title: "EnglishFlow — Estudo de Inglês",
  description: "App de estudo de inglês com Repetição Espaçada, Treino Diário e Correção de Escrita",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Titlebar />
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
        <UpdateModal />
      </body>
    </html>
  );
}

