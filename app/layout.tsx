import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Yatharth's LLM | RAG Document Chat App",
  description: "Yatharth's LLM - RAG Document Chat app powered by Next.js, Tailwind CSS, Supabase pgvector & OpenAI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-purple-950/40 text-purple-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
