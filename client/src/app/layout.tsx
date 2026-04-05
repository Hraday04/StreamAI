"use client";
import "../styles/globals.css";
import { Inter } from "next/font/google";
import { useEffect } from "react";
import { Navbar } from "../components/layout/Navbar";
import { useAuthStore } from "../store/useAuthStore";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { checkAuth, isLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} bg-background text-textMain min-h-screen antialiased flex flex-col`}
      >
        {isLoading ? (
          <div className="flex h-screen items-center justify-center bg-background">
            {/* Minimal Premium Loading Spinner */}
            <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-primary animate-spin"></div>
          </div>
        ) : (
          <>
            <Navbar />
            <main className="flex-grow w-full">{children}</main>

            {/* Footer */}
            <footer className="w-full bg-surface border-t border-zinc-800 py-8 mt-20">
              <div className="max-w-7xl mx-auto px-6 text-center text-sm text-textMuted">
                &copy; {new Date().getFullYear()} StreamAI. AI-Powered
                Entertainment.
              </div>
            </footer>
          </>
        )}
      </body>
    </html>
  );
}
