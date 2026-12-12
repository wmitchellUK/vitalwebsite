"use client";
import { useState } from "react";

type State = "idle" | "sending" | "done" | "error";

export function LeadForm({ source }: { source: string }) {
  const [state, setState] = useState<State>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return <p role="status" className="rounded-md bg-green-50 p-4">Thanks! We will contact you shortly.</p>;

  const input = "w-full rounded-md border border-gray-300 px-3 py-2";
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-sm font-semibold">Name
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="block text-sm font-semibold">Phone
        <input name="phone" type="tel" required autoComplete="tel" className={input} />
      </label>
      <label className="block text-sm font-semibold">Email
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm font-semibold">Interested in
        <select name="interest" className={input} defaultValue="solar">
          <option value="solar">Solar</option>
          <option value="battery">Battery storage</option>
          <option value="generator">Generator</option>
          <option value="all">All of the above</option>
        </select>
      </label>
      <label className="block text-sm font-semibold">City
        <input name="city" autoComplete="address-level2" className={input} />
      </label>
      {/* honeypot: hidden from humans */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button disabled={state === "sending"} className="w-full rounded-md bg-brand px-5 py-3 font-bold text-white disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Get my free estimate"}
      </button>
      {state === "error" && <p role="alert" className="text-sm text-red-700">Something went wrong. Please call us instead.</p>}
    </form>
  );
}
