"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    setLoading(false);
    if (!response.ok) {
      setError("Prihlaseni se nepodarilo. Zkontrolujte jmeno a heslo.");
      return;
    }
    router.push("/admin/clanky");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor="username" className="text-sm font-semibold text-white">
          Uzivatelske jmeno
        </label>
        <input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          required
          className="mt-2 min-h-11 w-full rounded-md border border-white/12 bg-white/5 px-3 text-white outline-none focus:border-signal-cyan"
        />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-semibold text-white">
          Heslo
        </label>
        <input
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 min-h-11 w-full rounded-md border border-white/12 bg-white/5 px-3 text-white outline-none focus:border-signal-cyan"
        />
      </div>
      {error ? <p className="rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="min-h-11 rounded-md bg-white px-5 py-3 text-sm font-semibold text-graphite-950 transition hover:bg-signal-cyan disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Prihlasuji..." : "Prihlasit se"}
      </button>
    </form>
  );
}
