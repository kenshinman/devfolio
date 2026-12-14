"use client";

import { useState } from "react";
import type { EndpointDoc } from "@/lib/api/openapi";

type Result = { status: number; ms: number; body: string; headers: [string, string][] };

export function TryIt({ endpoint }: { endpoint: EndpointDoc }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries((endpoint.params ?? []).map((p) => [p.name, p.required ? p.example : ""])),
  );
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  const url = (() => {
    let path = endpoint.path;
    const query = new URLSearchParams();
    for (const p of endpoint.params ?? []) {
      const v = values[p.name];
      if (p.in === "path") path = path.replace(`{${p.name}}`, encodeURIComponent(v || p.example));
      else if (v) query.set(p.name, v);
    }
    const qs = query.toString();
    return qs ? `${path}?${qs}` : path;
  })();

  async function run() {
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch(url);
      const text = await res.text();
      let body = text;
      try {
        body = JSON.stringify(JSON.parse(text), null, 2);
      } catch {}
      setResult({
        status: res.status,
        ms: Math.round(performance.now() - t0),
        body,
        headers: [...res.headers].filter(([k]) => k.startsWith("x-ratelimit") || k === "content-type"),
      });
    } catch (e) {
      setResult({ status: 0, ms: 0, body: String(e), headers: [] });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      {(endpoint.params ?? []).length > 0 && (
        <div className="flex flex-wrap gap-3">
          {endpoint.params!.map((p) => (
            <label key={p.name} className="flex flex-col gap-1 text-xs text-white/60">
              <span className="font-mono">
                {p.name} <span className="text-white/35">({p.in}{p.required ? ", required" : ""})</span>
              </span>
              {p.enum ? (
                <select
                  value={values[p.name]}
                  onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
                  className="rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 font-mono text-sm text-white"
                >
                  <option value="">(any)</option>
                  {p.enum.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  value={values[p.name]}
                  placeholder={p.example}
                  onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
                  className="rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 font-mono text-sm text-white placeholder:text-white/30"
                />
              )}
            </label>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={run}
          disabled={loading}
          className="rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-[#1a0f0a] transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Sending…" : "Try it"}
        </button>
        <code className="truncate font-mono text-xs text-white/50">GET {url}</code>
      </div>
      {result && (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-black/50">
          <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-2 font-mono text-xs">
            <span className={result.status >= 200 && result.status < 300 ? "text-emerald-400" : "text-rose-400"}>
              {result.status || "network error"}
            </span>
            <span className="text-white/40">{result.ms}ms</span>
            {result.headers.map(([k, v]) => (
              <span key={k} className="text-white/40">
                {k}: <span className="text-white/70">{v}</span>
              </span>
            ))}
          </div>
          <pre className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-emerald-200">{result.body}</pre>
        </div>
      )}
    </div>
  );
}
