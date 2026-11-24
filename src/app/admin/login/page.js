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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f2e8d7] px-4 py-12 text-[#35291f]">
      <div className="w-full max-w-md rounded-2xl border border-[#d7c7af] bg-[#fbf6ec] p-8 shadow-2xl sm:p-10">
        {/* Brand Lockup */}
        <div className="text-center">
          <Lockup
            className="mx-auto h-8 w-auto text-[#9a6a3e]"
            title="Vasundhara"
          />
          <h1 className="mt-4 text-lg font-medium text-[#35291f] tracking-wide">
            Vasundhara administration
          </h1>
          <p className="mt-1 text-xs text-[#786955]">
            Sign in to manage the website, collections and appointments.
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
              className="block text-xs uppercase tracking-wider text-[#786955] font-display font-medium"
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
              className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-4 py-2.5 text-sm text-[#35291f] placeholder-[#978670] focus:border-[#9a6a3e] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs uppercase tracking-wider text-[#786955] font-display font-medium"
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
              className="mt-1.5 w-full rounded-lg border border-[#d7c7af] bg-[#fbf6ec] px-4 py-2.5 text-sm text-[#35291f] placeholder-[#978670] focus:border-[#9a6a3e] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg admin-primary bg-[#9a6a3e] py-3 text-sm font-medium text-[#35291f] hover:bg-[#855931] disabled:opacity-50 transition-all shadow-md active:scale-[0.99]"
          >
            {loading ? "Authenticating..." : "Enter Admin Console"}
          </button>
        </form>

        <div className="mt-8 border-t border-[#fbf6ec] pt-4 text-center">
          <p className="text-[0.68rem] text-[#786955]">
            Vasundhara Diamond Roof · Secure Admin Gateway
          </p>
        </div>
      </div>
    </div>
  );
}
