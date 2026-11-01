import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Rocket, Eye, Code2, Loader2, Sparkles, FileCode, CheckCircle2 } from "lucide-react";
import { Nav, Progress } from "@/components/Nav";
import { api, DOMAIN } from "@/lib/api";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "AI Studio — Christfare" },
      { name: "description", content: "Décrivez votre site ou bot, l'IA Christfare le code et le publie sur votre sous-domaine." },
      { property: "og:title", content: "AI Studio — Christfare" },
      { property: "og:description", content: "Créez et publiez avec l'IA en un clic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Studio,
});

type Msg = { role: "user" | "ai"; text: string };

function Studio() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "Bonjour ! Décrivez le site, le script ou le bot que vous voulez créer." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [html, setHtml] = useState("");
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [sub, setSub] = useState("mon-site-ia");
  const [pub, setPub] = useState<number | null>(null);

  async function send() {
    const p = input.trim();
    if (!p || busy) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: p }]);
    setBusy(true);
    const r = await api.aiGenerate(p);
    setHtml(r.html);
    setMsgs((m) => [...m, { role: "ai", text: "C'est prêt ! J'ai généré index.html. Regardez l'aperçu à droite." }]);
    setBusy(false);
  }

  async function publish() {
    if (!html) return;
    setPub(0);
    const req = api.publish(sub, html);
    for (let i = 0; i <= 100; i += 5) { await new Promise((r) => setTimeout(r, 70)); setPub(i); }
    await req;
  }

  return (
    <div className="flex h-screen flex-col">
      <Nav />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2">
        <div className="flex items-center gap-2 text-sm"><Sparkles className="size-4 text-primary" /> AI Studio</div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-md border bg-card px-2">
            <input value={sub} onChange={(e) => setSub(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} className="w-28 bg-transparent py-1.5 font-mono text-xs outline-none" />
            <span className="font-mono text-xs text-muted-foreground">.{DOMAIN}</span>
          </div>
          <button onClick={publish} disabled={!html || (pub !== null && pub < 100)} className="inline-flex items-center gap-2 rounded-md bg-success px-3 py-1.5 text-sm font-medium text-success-foreground disabled:opacity-40">
            <Rocket className="size-4" /> Publier sur mon sous-domaine
          </button>
        </div>
      </div>
      {pub !== null && (
        <div className="flex items-center gap-3 border-b bg-card px-4 py-2 text-xs">
          {pub < 100 ? <><Loader2 className="size-3.5 animate-spin text-primary" /> Publication et configuration DNS…</> : <><CheckCircle2 className="size-3.5 text-success" /> En ligne : <a className="font-mono underline" href={`https://${sub}.${DOMAIN}`} target="_blank" rel="noreferrer">https://{sub}.{DOMAIN}</a></>}
          <div className="ml-auto w-40"><Progress value={pub} /></div>
        </div>
      )}

      <div className="grid min-h-0 flex-1 md:grid-cols-[380px_1fr]">
        <aside className="flex min-h-0 flex-col border-r">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[90%] rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "ml-auto bg-gradient-brand text-primary-foreground" : "bg-card border"}`}>{m.text}</div>
            ))}
            {busy && <div className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Génération du code…</div>}
          </div>
          <div className="border-t p-3">
            <div className="flex items-end gap-2 rounded-xl border bg-card p-2 focus-within:border-primary">
              <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} rows={2} placeholder="Décrivez le site, le script ou le bot que vous voulez créer..." className="flex-1 resize-none bg-transparent text-sm outline-none" />
              <button onClick={send} disabled={busy} className="rounded-lg bg-gradient-brand p-2 text-primary-foreground disabled:opacity-40" aria-label="Envoyer"><Send className="size-4" /></button>
            </div>
          </div>
        </aside>

        <section className="flex min-h-0 flex-col">
          <div className="flex gap-1 border-b p-2 text-xs">
            <button onClick={() => setTab("preview")} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 ${tab === "preview" ? "bg-secondary" : "text-muted-foreground"}`}><Eye className="size-3.5" /> Aperçu en direct</button>
            <button onClick={() => setTab("code")} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 ${tab === "code" ? "bg-secondary" : "text-muted-foreground"}`}><Code2 className="size-3.5" /> Code Source</button>
          </div>
          <div className="min-h-0 flex-1 bg-muted/40">
            {!html ? (
              <div className="grid h-full place-items-center text-sm text-muted-foreground">L'aperçu apparaîtra ici après votre première demande.</div>
            ) : tab === "preview" ? (
              <iframe title="Aperçu" srcDoc={html} sandbox="allow-scripts" className="h-full w-full border-0" />
            ) : (
              <div className="grid h-full grid-cols-[180px_1fr]">
                <div className="border-r p-2 text-xs"><div className="flex items-center gap-1.5 rounded bg-secondary px-2 py-1.5"><FileCode className="size-3.5 text-neon" /> index.html</div></div>
                <textarea value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} className="h-full w-full resize-none bg-background p-4 font-mono text-xs outline-none" />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
