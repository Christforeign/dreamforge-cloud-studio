import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, Plus, X, Save, KeyRound, Users, Loader2, Check } from "lucide-react";
import { Nav } from "@/components/Nav";
import { api, DOMAIN } from "@/lib/api";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration — Christfare" },
      { name: "description", content: "Panneau d'administration Christfare." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Administration — Christfare" },
      { property: "og:description", content: "Panneau d'administration privé." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

type Client = { email: string; plan: string; subdomains: string[] };

function Admin() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [prompt, setPrompt] = useState("Tu es l'assistant Christfare. Génère du code propre, moderne et sécurisé. Refuse tout contenu illégal ou malveillant.");
  const [words, setWords] = useState(["phishing", "malware", "crack", "ddos"]);
  const [word, setWord] = useState("");
  const [infra, setInfra] = useState([""]);
  const [keys, setKeys] = useState({ dns: "", zone: "", ai: "" });

  useEffect(() => { api.adminClients().then(setClients); }, []);

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Shield className="size-6 text-primary" /> Panneau Admin</h1>

        <Card icon={Users} title="Clients & sous-domaines actifs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-2">Client</th><th>Plan</th><th>Sous-domaines</th></tr></thead>
              <tbody>
                {!clients && <tr><td colSpan={3} className="py-6 text-center text-muted-foreground"><Loader2 className="mx-auto size-4 animate-spin" /></td></tr>}
                {clients?.map((c) => (
                  <tr key={c.email} className="border-t">
                    <td className="py-3">{c.email}</td>
                    <td><span className={`rounded-full px-2 py-0.5 text-xs ${c.plan === "Pro" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>{c.plan}</span></td>
                    <td className="space-x-1">{c.subdomains.map((s) => <span key={s} className="inline-block rounded bg-secondary px-1.5 py-0.5 font-mono text-xs">{s}.{DOMAIN}</span>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card icon={Shield} title="Règles de l'IA & Filtres" onSave={() => api.saveAdmin("ai-rules", { prompt, blacklist: words })}>
          <label className="text-xs text-muted-foreground">System Prompt</label>
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5} className="mt-1 w-full rounded-lg border bg-background p-3 font-mono text-xs outline-none focus:border-primary" />
          <label className="mt-4 block text-xs text-muted-foreground">Mots-clés interdits</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {words.map((w) => (
              <span key={w} className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-1 text-xs text-destructive">
                {w}<button onClick={() => setWords(words.filter((x) => x !== w))} aria-label={`Retirer ${w}`}><X className="size-3" /></button>
              </span>
            ))}
          </div>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const w = word.trim().toLowerCase(); if (w && !words.includes(w)) setWords([...words, w]); setWord(""); }}>
            <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Ajouter un mot-clé" className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
            <button className="inline-flex items-center gap-1 rounded-lg border px-3 text-sm hover:border-primary"><Plus className="size-4" /> Ajouter</button>
          </form>
        </Card>

        <Card icon={KeyRound} title="Clés API Backend" onSave={() => api.saveAdmin("keys", { infra, ...keys })}>
          <label className="text-xs text-muted-foreground">Tokens d'infrastructure (multi-comptes)</label>
          <div className="mt-2 space-y-2">
            {infra.map((t, i) => (
              <div key={i} className="flex gap-2">
                <Secret value={t} onChange={(v) => setInfra(infra.map((x, j) => (j === i ? v : x)))} placeholder={`Compte #${i + 1}`} />
                {infra.length > 1 && <button onClick={() => setInfra(infra.filter((_, j) => j !== i))} className="rounded-lg border px-2" aria-label="Retirer"><X className="size-4" /></button>}
              </div>
            ))}
            <button onClick={() => setInfra([...infra, ""])} className="inline-flex items-center gap-1 text-xs text-primary"><Plus className="size-3" /> Ajouter un compte</button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div><label className="text-xs text-muted-foreground">Token DNS</label><Secret value={keys.dns} onChange={(v) => setKeys({ ...keys, dns: v })} /></div>
            <div><label className="text-xs text-muted-foreground">Zone ID</label><Secret value={keys.zone} onChange={(v) => setKeys({ ...keys, zone: v })} /></div>
            <div><label className="text-xs text-muted-foreground">Clé API modèle IA (OpenRouter / DeepSeek)</label><Secret value={keys.ai} onChange={(v) => setKeys({ ...keys, ai: v })} /></div>
          </div>
        </Card>
      </main>
    </div>
  );
}

function Secret({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input type="password" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? "••••••••"} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm outline-none focus:border-primary" />;
}

function Card({ icon: I, title, children, onSave }: { icon: typeof Shield; title: string; children: React.ReactNode; onSave?: () => Promise<unknown> }) {
  const [s, setS] = useState<"idle" | "saving" | "done">("idle");
  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold"><I className="size-4 text-neon" /> {title}</h2>
        {onSave && (
          <button onClick={async () => { setS("saving"); await onSave(); setS("done"); setTimeout(() => setS("idle"), 1500); }} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-brand px-3 py-1.5 text-xs font-medium text-primary-foreground">
            {s === "saving" ? <Loader2 className="size-3.5 animate-spin" /> : s === "done" ? <Check className="size-3.5" /> : <Save className="size-3.5" />}
            {s === "done" ? "Enregistré" : "Enregistrer"}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
