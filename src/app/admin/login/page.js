"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lockup } from "@/components/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Invalid credentials");
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message || "Failed to authenticate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0c0f] px-4 py-12 text-neutral-200">
      <div className="w-full max-w-md rounded-2xl border border-[#20252e] bg-[#12151c] p-8 shadow-2xl sm:p-10">
        {/* Brand Lockup */}
        <div className="text-center">
          <Lockup
            className="mx-auto h-8 w-auto text-[#9a6a3e]"
            title="Vasundhara"
          />
          <h1 className="mt-4 text-lg font-medium text-white tracking-wide">
            Atelier Database Console
          </h1>
          <p className="mt-1 text-xs text-neutral-400">
            Sign in with administrative credentials to access database tables.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-red-500/30 bg-red-950/40 p-3 text-center text-xs text-red-300 animate-fadeIn">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs uppercase tracking-wider text-neutral-400 font-display font-medium"
            >
              Admin Email
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="admin@vasundhara.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#242933] bg-[#181c24] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#9a6a3e] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs uppercase tracking-wider text-neutral-400 font-display font-medium"
            >
              Passphrase / Password
            </label>
            <input
              id="password"
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#242933] bg-[#181c24] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#9a6a3e] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-[#9a6a3e] py-3 text-sm font-medium text-white hover:bg-[#855931] disabled:opacity-50 transition-all shadow-md active:scale-[0.99]"
          >
            {loading ? "Authenticating..." : "Enter Admin Console"}
          </button>
        </form>

        <div className="mt-8 border-t border-[#1c2028] pt-4 text-center">
          <p className="text-[0.68rem] text-neutral-500">
            Vasundhara Diamond Roof · Secure Admin Gateway
          </p>
        </div>
      </div>
    </div>
  );
}
