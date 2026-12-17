import { useState } from "react";
import { Mail, Globe, Tag, X, Server } from "lucide-react";

import { ConnectionGuide } from "@/components/ConnectionGuide";
import { checkoutTotal } from "@/lib/api";

export type PlanId = "domain" | "hosting";

const DOMAIN_PRICE = 2;
const HOSTING = 5;
const PROMOS: Record<string, number> = { HUB10: 0.1, BIENVENUE: 0.2 };

const ADDONS = [
  { id: "mail", icon: Mail, name: "1hub Mail", tier: "Pro", title: "E-mail pour votre domaine", desc: "Avec calendrier intégré, brouillons IA ultra-rapides et configuration sans effort.", after: 0.98 },
  { id: "site", icon: Globe, name: "1hub Site", tier: "Standard", title: "Créez un site web avec l'IA", desc: "Créez le site web de vos rêves en quelques minutes, sans compétences techniques, juste vos idées.", after: 5 },
];

const usd = (n: number) => `${n.toFixed(2).replace(".", ",")} $US`;

export function Checkout({ domain, initialPlan = "domain", onClose }: { domain: string; initialPlan?: PlanId; onClose: () => void }) {
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [addons, setAddons] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoErr, setPromoErr] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [done, setDone] = useState(false);

  const subtotal = plan === "hosting" ? HOSTING : DOMAIN_PRICE;
  const promoOff = promo ? subtotal * (PROMOS[promo] ?? 0) : 0;
  const savings = promoOff;
  const total = checkoutTotal(plan, promo ? (PROMOS[promo] ?? 0) : 0);

  function applyPromo() {
    const c = code.trim().toUpperCase();
    if (PROMOS[c]) { setPromo(c); setPromoErr(false); } else setPromoErr(true);
  }


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Votre panier" className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border bg-card p-6 text-left" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Votre panier</h2>
          <button onClick={onClose} aria-label="Fermer" className="rounded-md p-1 hover:bg-secondary"><X className="size-5" /></button>
        </div>

        {done ? (
          <ConnectionGuide domain={domain} />
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
            <div className="space-y-4">
              <div className="rounded-xl border p-4">
                <p className="font-mono font-medium">{domain}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <PlanOpt active={plan === "domain"} onClick={() => setPlan("domain")} icon={Globe} title="Sous-domaine seul" price="2,00 $US" sub="paiement unique" />
                  <PlanOpt active={plan === "hosting"} onClick={() => setPlan("hosting")} icon={Server} title="Adresse + Hébergement" price="5,00 $US/mo" sub="ressources limitées · bientôt disponible" />
                </div>
              </div>

              <h3 className="pt-2 text-sm font-semibold">Fréquemment ajoutés ensemble</h3>
              {ADDONS.map((a) => {
                const on = addons.includes(a.id);
                return (
                  <div key={a.id} className="rounded-xl border p-4">
                    <div className="flex items-center gap-2 text-sm">
                      <a.icon className="size-4 text-neon" />
                      <span className="font-medium">{a.name}</span>
                      <span className="text-muted-foreground">{a.tier}</span>
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">Bientôt disponible</span>
                    </div>
                    <p className="mt-2 font-medium">{a.title}</p>
                    <p className="text-sm text-muted-foreground">{a.desc}</p>
                    <div className="mt-3 flex items-end justify-between">
                      <div>
                        <p className="text-sm font-semibold">0,00 $US pour 30 jours</p>
                        <p className="text-xs text-muted-foreground">{usd(a.after)}/mo après l'essai</p>
                      </div>
                      <button disabled
                        className={`rounded-lg px-3 py-1.5 text-sm ${on ? "bg-success/15 text-success" : "border hover:bg-secondary"}`}>
                        Bientôt disponible
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="h-fit space-y-3 rounded-xl border bg-background/50 p-4 text-sm">
              {!showPromo ? (
                <button onClick={() => setShowPromo(true)} className="inline-flex items-center gap-1 text-primary hover:underline"><Tag className="size-4" /> Ajouter un code promo</button>
              ) : promo ? (
                <p className="text-success">Code {promo} appliqué (-{(PROMOS[promo] ?? 0) * 100}%)</p>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code promo" className="min-w-0 flex-1 rounded-md border bg-transparent px-2 py-1.5 uppercase outline-none" />
                    <button onClick={applyPromo} className="rounded-md border px-3 hover:bg-secondary">OK</button>
                  </div>
                  {promoErr && <p className="mt-1 text-xs text-destructive">Code invalide</p>}
                </div>
              )}
              <Row l="Sous-total" r={usd(subtotal)} />
              <Row l="Vos économies finales" r={`- ${usd(savings)}`} cls="text-success" />
              <p className="text-xs text-muted-foreground">Adresse en sous-domaine de 1hub.site, pas un domaine indépendant. Aucun frais ICANN facturé.</p>
              {addons.length > 0 && <Row l={`Essais (${addons.length})`} r="0,00 $US" />}
              <div className="flex items-end justify-between border-t pt-3">
                <span className="font-semibold">Total</span>
                <span className="text-right">
                  <span className="text-xl font-bold">{usd(total)}</span>
                </span>
              </div>
              {plan === "hosting" && <p className="text-xs text-muted-foreground">{usd(HOSTING)}/mois, adresse incluse. Offre bientôt disponible.</p>}
              <p className="text-xs text-muted-foreground">Aperçu uniquement : aucun paiement ni réservation. Les codes promo sont des exemples.</p>
              <button onClick={() => setDone(true)} className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-brand py-2.5 font-medium text-primary-foreground disabled:opacity-60">
                Découvrir la connexion du site
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ l, r, cls = "" }: { l: string; r: string; cls?: string }) {
  return <div className={`flex justify-between ${cls}`}><span className="text-muted-foreground">{l}</span><span>{r}</span></div>;
}

function PlanOpt({ active, onClick, icon: I, title, price, sub }: { active: boolean; onClick: () => void; icon: typeof Globe; title: string; price: string; sub: string }) {
  return (
    <button onClick={onClick} className={`rounded-lg border p-3 text-left ${active ? "border-primary bg-accent/40" : "hover:bg-secondary"}`}>
      <I className="size-4 text-neon" />
      <p className="mt-2 text-sm font-medium">{title}</p>
      <p className="text-sm font-semibold">{price}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </button>
  );
}
