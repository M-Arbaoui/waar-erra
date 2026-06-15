"use client";
import Link from "next/link";
import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold mb-2">Player not found</h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>Check the username and try again.</p>
        <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium"
          style={{ background: "var(--red)" }}>
          <Search size={16} /> Search again
        </Link>
      </div>
    </div>
  );
}
