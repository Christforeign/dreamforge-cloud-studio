import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Loader2, Search, X, Rocket, Bot, Sparkles, Zap } from "lucide-react";
import { Nav } from "@/components/Nav";
import { api, DOMAIN } from "@/lib/api";
import { Checkout, type PlanId } from "@/components/Checkout";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Christfare — Hébergement Cloud & Builder IA" },
      { name: "description", content: "Déployez sites, bots et apps en 30 secondes avec votre propre sous-domaine christfare.com." },
      { property: "og:title", content: "Christfare — Hébergement Cloud & Builder IA" },
      { property: "og:description", content: "Déployez en 30 secondes avec votre sous-domaine. Builder IA intégré." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "taken">("idle");
  const [cart, setCart] = useState<PlanId | null>(null);

  async function check() {
    const n = name.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!n) return;
    setName(n);
    setState("loading");
    const r = await api.checkSubdomain(n);
    setState(r.available ? "ok" : "taken");
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-24 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="size-3 text-primary" /> Nouveau : AI Studio intégré
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Déployez vos sites, bots et applications en <span className="text-gradient">30 secondes</span> avec votre propre sous-domaine
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Hébergement cloud tout-en-un, SSL automatique et builder IA. Vous imaginez, Christfare met en ligne.
          </p>

          <div className="mx-auto mt-10 max-w-xl">
            <div className="flex items-center rounded-xl border bg-card p-1.5 shadow-glow focus-within:ring-2 focus-within:ring-ring">
              <Search className="ml-2 size-4 text-muted-foreground" />
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); setState("idle"); }}
                onKeyDown={(e) => e.key === "Enter" && check()}
                placeholder="ton-projet"
                className="min-w-0 flex-1 bg-transparent px-2 py-2 font-mono text-sm outline-none"
              />
              <span className="hidden font-mono text-sm text-muted-foreground sm:inline">.{DOMAIN}</span>
              <button onClick={check} className="ml-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground">
                Vérifier
              </button>
            </div>
            <div className="mt-3 h-8 text-sm">
              {state === "loading" && <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Vérification DNS…</span>}
              {state === "ok" && (
                <span className="inline-flex items-center gap-2 rounded-full bg-success/15 px-3 py-1 text-success">
                  <Check className="size-4" /> {name}.{DOMAIN} — Disponible pour 2$
                  <button onClick={() => setCart("domain")} className="ml-1 rounded-full bg-gradient-brand px-3 py-0.5 text-xs text-primary-foreground">Acheter</button>
                </span>
              )}
              {state === "taken" && (
                <span className="inline-flex items-center gap-2 rounded-full bg-destructive/15 px-3 py-1 text-destructive">
                  <X className="size-4" /> Déjà pris, essayez un autre nom
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-3">
        {[
          { i: Rocket, t: "Déploiement ZIP & GitHub", d: "Glissez un .zip ou collez un dépôt, c'est en ligne." },
          { i: Bot, t: "Bots 24/7", d: "Node.js, Discord, Telegram — toujours actifs." },
          { i: Zap, t: "Builder IA", d: "Décrivez, l'IA code, publiez en un clic." },
        ].map(({ i: I, t, d }) => (
          <div key={t} className="rounded-xl border bg-card p-6">
            <I className="size-5 text-neon" />
            <h3 className="mt-4 font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section id="tarifs" className="mx-auto max-w-4xl px-4 pb-28">
        <h2 className="text-center text-3xl font-bold">Tarifs simples</h2>
        <p className="mt-2 text-center text-muted-foreground">Hébergement : 3 jours d'essai gratuit, sans engagement.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Plan onPick={() => setCart("domain")} name="Domaine seul" price="2$" period="une fois" features={["1 nom de domaine", "Frais ICANN inclus", "Gestion DNS", "Sans hébergement"]} />
          <Plan onPick={() => setCart("hosting")} highlight name="Domaine + Hébergement" price="5$" period="/mois" features={["3 jours gratuits", "1 nom de domaine inclus", "Hébergement limité (512 Mo RAM, 1 Go disque)", "Déploiement ZIP / GitHub", "SSL automatique"]} />
        </div>
      </section>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">© 2026 Christfare. Tous droits réservés.</footer>
      {cart && <Checkout domain={`${name || "mon-projet"}.${DOMAIN}`} initialPlan={cart} onClose={() => setCart(null)} />}
    </div>
  );
}

function Plan({ name, price, period, features, highlight, onPick }: { name: string; price: string; period: string; features: string[]; highlight?: boolean; onPick: () => void }) {
  return (
    <div className={`relative rounded-2xl border p-8 ${highlight ? "border-primary/60 bg-accent/40 shadow-glow" : "bg-card"}`}>
      {highlight && <span className="absolute -top-3 right-6 rounded-full bg-gradient-brand px-3 py-0.5 text-xs font-medium text-primary-foreground">Populaire</span>}
      <h3 className="font-semibold">{name}</h3>
      <p className="mt-4"><span className="text-5xl font-bold">{price}</span> <span className="text-muted-foreground">{period}</span></p>
      <ul className="mt-6 space-y-3 text-sm">
        {features.map((f) => <li key={f} className="flex gap-2"><Check className="size-4 shrink-0 text-success" />{f}</li>)}
      </ul>
      <button onClick={onPick} className={`mt-8 block w-full rounded-lg py-2.5 text-center text-sm font-medium ${highlight ? "bg-gradient-brand text-primary-foreground" : "border hover:bg-secondary"}`}>
        Choisir
      </button>
    </div>
  );
}
