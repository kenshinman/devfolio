import type { Metadata } from "next";
import Link from "next/link";
import { buildOpenApi, endpoints } from "@/lib/api/openapi";
import { TryIt } from "./TryIt";

export const metadata: Metadata = {
  title: "API docs — Kehinde Orilogbon",
  description: "The typed, public REST API that powers kenshinman.me.",
};

type JsonSchema = {
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  $ref?: string;
  enum?: unknown[];
  format?: string;
  nullable?: boolean;
  anyOf?: JsonSchema[];
};

function typeLabel(s: JsonSchema): string {
  if (s.$ref) return s.$ref.split("/").pop()!;
  if (s.enum) return s.enum.map((e) => JSON.stringify(e)).join(" | ");
  if (s.anyOf) return s.anyOf.map(typeLabel).join(" | ");
  if (s.type === "array" && s.items) return `${typeLabel(s.items)}[]`;
  const t = Array.isArray(s.type) ? s.type.join(" | ") : (s.type ?? "any");
  return `${t}${s.format ? ` (${s.format})` : ""}${s.nullable ? " | null" : ""}`;
}

function SchemaTable({ name, schema }: { name: string; schema: JsonSchema }) {
  return (
    <div id={`schema-${name}`} className="scroll-mt-24 rounded-2xl border border-white/10 bg-white/[0.02]">
      <h3 className="border-b border-white/10 px-4 py-2.5 font-mono text-sm text-white">{name}</h3>
      <table className="w-full text-left text-xs">
        <tbody>
          {Object.entries(schema.properties ?? {}).map(([k, v]) => (
            <tr key={k} className="border-b border-white/5 last:border-0">
              <td className="px-4 py-2 font-mono text-white/85">
                {k}
                {!schema.required?.includes(k) && <span className="text-white/35">?</span>}
              </td>
              <td className="px-4 py-2 font-mono text-emerald-300/90">{typeLabel(v)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ApiDocs() {
  const spec = buildOpenApi("https://www.kenshinman.me");
  const schemas = spec.components.schemas as Record<string, JsonSchema>;

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#233b4c_0%,#151e27_55%)]">
      <div className="mx-auto max-w-5xl px-5 py-16">
        <Link href="/" className="font-mono text-sm text-white/60 hover:text-white">
          ← back to the office
        </Link>
        <header className="mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">REST · v1 · OpenAPI 3.1</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white md:text-5xl">Portfolio API</h1>
          <p className="mt-3 max-w-2xl text-white/70">
            The same typed API that powers this site. Every payload is validated with zod, and the schemas below
            are generated from those zod definitions, so the docs can&apos;t drift from the code.
          </p>
          <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            {[
              ["Base URL", "/api/v1"],
              ["Rate limit", "60 req/min per IP per server instance"],
              ["Auth", "None · CORS open for GET"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="text-xs text-white/45">{k}</div>
                <div className="mt-0.5 font-mono text-white">{v}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-white/55">
            Envelope: <code className="font-mono text-white/80">{`{ data, meta }`}</code> on success,{" "}
            <code className="font-mono text-white/80">{`{ error: { code, message } }`}</code> on failure. Raw spec:{" "}
            <a href="/api/v1/openapi.json" className="font-mono text-accent hover:underline">
              /api/v1/openapi.json
            </a>
          </p>
        </header>

        <section className="mt-12 space-y-4">
          <h2 className="text-xl font-semibold text-white">Endpoints</h2>
          {endpoints.map((e) => (
            <article key={e.path} className="rounded-2xl border border-white/10 bg-[#0d0f1f]/70 p-5 backdrop-blur">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                  {e.method}
                </span>
                <code className="font-mono text-white">{e.path}</code>
                <span className="text-sm text-white/50">{e.summary}</span>
              </div>
              <p className="mt-2 text-sm text-white/65">{e.description}</p>
              <p className="mt-2 text-xs text-white/45">
                Returns{" "}
                <a href={`#schema-${e.schema}`} className="font-mono text-accent hover:underline">
                  {e.schema}
                  {e.isArray ? "[]" : ""}
                </a>
              </p>
              <TryIt endpoint={e} />
            </article>
          ))}
        </section>

        <section className="mt-14">
          <h2 className="mb-4 text-xl font-semibold text-white">Schemas</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(schemas).map(([name, s]) => (
              <SchemaTable key={name} name={name} schema={s} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
