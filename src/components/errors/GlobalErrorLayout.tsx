// app/global-error.js

// Error boundaries must be Client Components
"use client";
import Image from "next/image";
import "@/app/globals.css";
import ErrorView from "./Error";

export default function GlobalErrorLayout({
  reset,
}: {
  error?: Error & { digest?: string };
  reset?: () => void;
}) {
  // Next does not expose a reliable status code here; do not invent one.
  return (
    // global-error must include html and body tags
    <html lang="en">
      <body className="h-[80vh] relative flex flex-col justify-center items-center bg-slate-300">
        <header className=" absolute top-0 w-full flex justify-between items-center p-3">
          <div className="flex items-center gap-2">
            <Image src="/favicon.ico" alt="favicon" width={50} height={50} className="w-9" />
            <span className="text-xl font-bold">Anix Lab</span>
          </div>
        </header>
        <ErrorView reset={reset} />
      </body>
    </html>
  );
}
