import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Loader2, Search, X, Rocket, Bot, Sparkles, Zap } from "lucide-react";
import { Nav } from "@/components/Nav";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { api, DOMAIN, BACKEND_READY, isValidSubdomain, visiblePublicSites } from "@/lib/api";
import { Checkout, type PlanId } from "@/components/Checkout";

const publicSitesOptions = queryOptions({ queryKey: ["public-sites"], queryFn: () => api.publicSites() });

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSitesOptions),
  head: () => ({
    meta: [
      { title: "1hub — Votre adresse, votre présence en ligne" },
      { name: "description", content: "Découvrez les adresses en .1hub.site et les sites de notre communauté." },
      { property: "og:title", content: "1hub — Votre adresse, votre présence en ligne" },
      { property: "og:description", content: "Votre adresse en .1hub.site. Hébergement et outils de création bientôt disponibles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <div className="min-h-screen"><Nav /><p className="p-10 text-center text-muted-foreground">La vitrine est momentanément indisponible. Réessayez plus tard.</p></div>,
  notFoundComponent: () => <div className="p-10 text-center">Cette page est introuvable.</div>,
  component: Landing,
});

function Landing() {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const { data } = useSuspenseQuery(publicSitesOptions);
  const sites = visiblePublicSites(data);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "taken">("idle");
  const [cart, setCart] = useState<PlanId | null>(null);

  async function check() {
    const n = name.trim().toLowerCase();
    setError("");
    if (!isValidSubdomain(n)) { setState("idle"); setError("Choisissez un nom de 1 à 63 caractères : lettres, chiffres et tirets, sans tiret au début ou à la fin. Certains noms sont réservés."); return; }
    setName(n);
    setState("loading");
    try {
      const r = await api.checkSubdomain(n);
      setState(r.available ? "ok" : "taken");
    } catch { setState("idle"); setError("Vérification bientôt disponible. Aucun nom n’est réservé ni facturé pour le moment."); }
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-24 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="size-3 text-primary" /> Votre prochaine adresse en ligne
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Votre projet mérite <span className="text-gradient">sa propre adresse.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Choisissez une adresse en .1hub.site pour votre site. Nos outils d’hébergement et de création arrivent bientôt.
          </p>

          <div className="mx-auto mt-10 max-w-xl">
            <div className="flex items-center rounded-xl border bg-card p-1.5 shadow-glow focus-within:ring-2 focus-within:ring-ring">
              <Search className="ml-2 size-4 text-muted-foreground" />
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); setState("idle"); }}
                onKeyDown={(e) => e.key === "Enter" && check()}
                aria-label="Nom du sous-domaine"
                placeholder="ton-projet"
                className="min-w-0 flex-1 bg-transparent px-2 py-2 font-mono text-sm outline-none"
              />
              <span className="font-mono text-xs text-muted-foreground sm:text-sm">.{DOMAIN}</span>
              <button disabled={!ready || state === "loading"} onClick={check} className="ml-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-medium text-primary-foreground">
                Vérifier
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{BACKEND_READY ? "Disponibilité vérifiée par 1hub." : "Recherche et achat : bientôt disponibles."}</p>
            <div className="mt-3 min-h-8 text-sm" role="status">
              {error && <p className="text-muted-foreground">{error}</p>}
              {state === "loading" && <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Vérification de disponibilité…</span>}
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
          { i: Rocket, t: "Déploiement ZIP & GitHub", d: "Importez votre projet pour une future mise en ligne." },
          { i: Bot, t: "Bots 24/7", d: "Un espace dédié aux bots et à leurs ressources." },
          { i: Zap, t: "Builder IA", d: "Un assistant pour transformer vos idées en sites." },
        ].map(({ i: I, t, d }) => (
          <div key={t} className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between gap-2"><I className="size-5 text-neon" /><span className="rounded-full bg-secondary px-2 py-1 text-xs text-muted-foreground">Bientôt disponible</span></div>
            <h3 className="mt-4 font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section id="tarifs" className="mx-auto max-w-4xl px-4 pb-28">
        <h2 className="text-center text-3xl font-bold">Tarifs simples</h2>
        <p className="mt-2 text-center text-muted-foreground">Une adresse seule ou un espace pour votre site. Offres bientôt disponibles.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Plan onPick={() => setCart("domain")} name="Sous-domaine seul" price="2$" period="une fois" features={["1 adresse en .1hub.site", "Connexion à un site existant", "Sans hébergement", "Achat bientôt disponible"]} />
          <Plan onPick={() => setCart("hosting")} highlight name="Adresse + Hébergement" price="5$" period="/mois" features={["1 adresse en .1hub.site incluse", "Hébergement limité (512 Mo RAM, 1 Go disque)", "Déploiement ZIP / GitHub à venir", "Bientôt disponible"]} />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="text-2xl font-bold">Les sites de la communauté</h2>
        <p className="mt-2 text-sm text-muted-foreground">Découvrez les sites publics actifs en .1hub.site.</p>
        {sites.length === 0 ? <div className="mt-6 rounded-xl border bg-card p-8 text-center text-muted-foreground">Les premiers sites apparaîtront ici après leur activation.</div> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{sites.map((site) => <a key={site.subdomain} href={`https://${site.subdomain}.${DOMAIN}`} target="_blank" rel="noreferrer" className="min-w-0 rounded-xl border bg-card p-5 hover:border-primary"><h3 className="truncate font-semibold">{site.name}</h3><p className="mt-2 break-all font-mono text-sm text-primary">{site.subdomain}.{DOMAIN} ↗</p></a>)}</div>}
      </section>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">© 2026 1hub. Tous droits réservés.</footer>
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
        Voir l’offre
      </button>
    </div>
  );
}
