import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Plus, UploadCloud, Github, Sparkles, X, Loader2, CheckCircle2, Globe, Bot } from "lucide-react";
import { Nav, Progress } from "@/components/Nav";
import { api, DOMAIN, type Project } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Christfare" },
      { name: "description", content: "Gérez vos projets, sous-domaines et déploiements Christfare." },
      { property: "og:title", content: "Dashboard — Christfare" },
      { property: "og:description", content: "Vos projets et déploiements en un coup d'œil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { api.listProjects().then(setProjects); }, []);

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Mes projets</h1>
            <p className="text-sm text-muted-foreground">Pack Starter · 512 Mo RAM par projet</p>
          </div>
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow">
            <Plus className="size-4" /> Nouveau Déploiement
          </button>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {!projects && [0, 1, 2].map((i) => <div key={i} className="h-48 animate-pulse rounded-xl border bg-card" />)}
          {projects?.map((p) => {
            const pct = Math.round((p.ramUsed / p.ramMax) * 100);
            return (
              <div key={p.id} className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 font-semibold">
                    {p.type === "bot" ? <Bot className="size-4 text-neon" /> : <Globe className="size-4 text-neon" />}
                    {p.name}
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs ${p.status === "online" ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>
                    <span className={`size-1.5 rounded-full ${p.status === "online" ? "bg-success animate-pulse" : "bg-muted-foreground"}`} />
                    {p.status === "online" ? "En ligne" : "Arrêté"}
                  </span>
                </div>
                <a href={`https://${p.subdomain}.${DOMAIN}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-primary">
                  https://{p.subdomain}.{DOMAIN} <ExternalLink className="size-3" />
                </a>
                <div className="mt-5 flex justify-between text-xs text-muted-foreground">
                  <span>RAM</span><span className="font-mono">{p.ramUsed} Mo / {p.ramMax} Mo</span>
                </div>
                <div className="mt-1.5"><Progress value={pct} /></div>
                <button className="mt-4 w-full rounded-lg border py-2 text-xs font-medium hover:border-primary hover:text-primary">
                  Augmenter la RAM (Upgrade Pro)
                </button>
              </div>
            );
          })}
        </div>
      </main>
      {open && <DeployModal onClose={() => setOpen(false)} />}
    </div>
  );
}

const STEPS = ["Envoi des fichiers", "Extraction du ZIP", "Installation des dépendances", "Configuration DNS", "Émission du certificat SSL"];

function DeployModal({ onClose }: { onClose: () => void }) {
  const nav = useNavigate();
  const [tab, setTab] = useState<"zip" | "github" | "ai">("zip");
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [sub, setSub] = useState("");
  const [kind, setKind] = useState<"web" | "bot">("web");
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");
  const [env, setEnv] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function deploy() {
    setProgress(0);
    const payload = tab === "zip" ? { source: "zip", fileName: file?.name, subdomain: sub, type: kind } : { source: "github", repo, branch, env, subdomain: sub };
    const req = api.deploy(payload);
    for (let p = 0; p <= 100; p += 4) {
      await new Promise((r) => setTimeout(r, 90));
      setProgress(p);
    }
    await req;
  }

  const step = progress === null ? -1 : Math.min(STEPS.length - 1, Math.floor((progress / 100) * STEPS.length));
  const done = progress === 100;
  const canDeploy = sub && (tab === "zip" ? file : repo);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-glow" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Nouveau Déploiement</h2>
          <button onClick={onClose} aria-label="Fermer"><X className="size-4 text-muted-foreground" /></button>
        </div>

        {progress !== null ? (
          <div className="py-6">
            <Progress value={progress} />
            <p className="mt-2 text-right font-mono text-xs text-muted-foreground">{progress}%</p>
            <ul className="mt-4 space-y-2 text-sm">
              {STEPS.map((s, i) => (
                <li key={s} className={`flex items-center gap-2 ${i <= step || done ? "text-foreground" : "text-muted-foreground"}`}>
                  {i < step || done ? <CheckCircle2 className="size-4 text-success" /> : i === step ? <Loader2 className="size-4 animate-spin text-primary" /> : <span className="size-4 rounded-full border" />}
                  {s}
                </li>
              ))}
            </ul>
            {done && (
              <div className="mt-6 rounded-lg bg-success/10 p-4 text-sm text-success">
                Déployé ! <a className="font-mono underline" href={`https://${sub}.${DOMAIN}`} target="_blank" rel="noreferrer">https://{sub}.{DOMAIN}</a>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 text-xs">
              {([["zip", "Fichier .ZIP", UploadCloud], ["github", "GitHub", Github], ["ai", "Créer avec l'IA", Sparkles]] as const).map(([k, l, I]) => (
                <button key={k} onClick={() => (k === "ai" ? nav({ to: "/studio" }) : setTab(k))} className={`flex items-center justify-center gap-1.5 rounded-md py-2 ${tab === k ? "bg-card text-foreground" : "text-muted-foreground"}`}>
                  <I className="size-3.5" />{l}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {tab === "zip" ? (
                <>
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
                    onClick={() => inputRef.current?.click()}
                    className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${drag ? "border-primary bg-accent" : "hover:border-primary/50"}`}
                  >
                    <UploadCloud className="mx-auto size-8 text-primary" />
                    <p className="mt-2 text-sm">{file ? file.name : "Glissez votre fichier .zip ici"}</p>
                    <p className="text-xs text-muted-foreground">ou cliquez pour parcourir</p>
                    <input ref={inputRef} type="file" accept=".zip" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(["web", "bot"] as const).map((k) => (
                      <button key={k} onClick={() => setKind(k)} className={`rounded-lg border py-2 text-sm ${kind === k ? "border-primary text-primary" : "text-muted-foreground"}`}>
                        {k === "web" ? "Site Web" : "Bot Node.js"}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Field label="URL du dépôt GitHub"><input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/user/repo" className="inp" /></Field>
                  <Field label="Branche"><input value={branch} onChange={(e) => setBranch(e.target.value)} className="inp" /></Field>
                  <Field label="Variables d'environnement (.env)"><textarea value={env} onChange={(e) => setEnv(e.target.value)} rows={3} placeholder={"TOKEN=xxxx\nPORT=3000"} className="inp font-mono" /></Field>
                </>
              )}
              <Field label="Sous-domaine">
                <div className="flex items-center rounded-lg border bg-background px-3">
                  <input value={sub} onChange={(e) => setSub(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="mon-projet" className="min-w-0 flex-1 bg-transparent py-2 font-mono text-sm outline-none" />
                  <span className="font-mono text-xs text-muted-foreground">.{DOMAIN}</span>
                </div>
              </Field>
              <button disabled={!canDeploy} onClick={deploy} className="w-full rounded-lg bg-gradient-brand py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-40">
                Déployer maintenant
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="[&_.inp]:w-full [&_.inp]:rounded-lg [&_.inp]:border [&_.inp]:bg-background [&_.inp]:px-3 [&_.inp]:py-2 [&_.inp]:text-sm [&_.inp]:outline-none [&_.inp:focus]:border-primary">{children}</div>
    </label>
  );
}
