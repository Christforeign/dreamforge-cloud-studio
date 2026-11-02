import { useState } from "react";
import { Check, Loader2, Mail, Globe, Tag, X, Server } from "lucide-react";

export type PlanId = "domain" | "hosting";

const LIST_PRICE = 3.85; // prix catalogue barré
const DOMAIN_PRICE = 1.8; // + 0.20 ICANN = 2.00 $
const ICANN = 0.2;
const HOSTING = 5;
const PROMOS: Record<string, number> = { CHRIST10: 0.1, BIENVENUE: 0.2 };

const ADDONS = [
  { id: "mail", icon: Mail, name: "Christfare Mail", tier: "Pro", title: "E-mail pour votre domaine", desc: "Avec calendrier intégré, brouillons IA ultra-rapides et configuration sans effort.", after: 0.98 },
  { id: "site", icon: Globe, name: "Christfare Site", tier: "Standard", title: "Créez un site web avec l'IA", desc: "Créez le site web de vos rêves en quelques minutes, sans compétences techniques, juste vos idées.", after: 5 },
];

const usd = (n: number) => `${n.toFixed(2).replace(".", ",")} $US`;

export function Checkout({ domain, initialPlan = "domain", onClose }: { domain: string; initialPlan?: PlanId; onClose: () => void }) {
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [addons, setAddons] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoErr, setPromoErr] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);

  const subtotal = LIST_PRICE;
  const promoOff = promo ? DOMAIN_PRICE * (PROMOS[promo] ?? 0) : 0;
  const savings = LIST_PRICE - DOMAIN_PRICE + promoOff;
  const total = subtotal - savings + ICANN;

  function applyPromo() {
    const c = code.trim().toUpperCase();
    if (PROMOS[c]) { setPromo(c); setPromoErr(false); } else setPromoErr(true);
  }

  async function pay() {
    setPaying(true);
    await new Promise((r) => setTimeout(r, 1500));
    setPaying(false);
    setDone(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border bg-card p-6 text-left" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Votre panier</h2>
          <button onClick={onClose} aria-label="Fermer" className="rounded-md p-1 hover:bg-secondary"><X className="size-5" /></button>
        </div>

        {done ? (
          <div className="py-12 text-center">
            <Check className="mx-auto size-10 text-success" />
            <p className="mt-4 text-lg font-semibold">Paiement confirmé</p>
            <p className="mt-1 text-sm text-muted-foreground font-mono">{domain} est à vous.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
            <div className="space-y-4">
              <div className="rounded-xl border p-4">
                <p className="font-mono font-medium">{domain}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <PlanOpt active={plan === "domain"} onClick={() => setPlan("domain")} icon={Globe} title="Domaine seul" price="2,00 $US" sub="paiement unique" />
                  <PlanOpt active={plan === "hosting"} onClick={() => setPlan("hosting")} icon={Server} title="Domaine + Hébergement" price="5,00 $US/mo" sub="3 jours gratuits, ressources limitées" />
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
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">Essai</span>
                    </div>
                    <p className="mt-2 font-medium">{a.title}</p>
                    <p className="text-sm text-muted-foreground">{a.desc}</p>
                    <div className="mt-3 flex items-end justify-between">
                      <div>
                        <p className="text-sm font-semibold">0,00 $US pour 30 jours</p>
                        <p className="text-xs text-muted-foreground">{usd(a.after)}/mo après l'essai</p>
                      </div>
                      <button onClick={() => setAddons(on ? addons.filter((x) => x !== a.id) : [...addons, a.id])}
                        className={`rounded-lg px-3 py-1.5 text-sm ${on ? "bg-success/15 text-success" : "border hover:bg-secondary"}`}>
                        {on ? "✓ Ajouté" : "Ajouter au panier"}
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
              <Row l="Frais ICANN" r={`+ ${usd(ICANN)}`} />
              {plan === "hosting" && <Row l="Hébergement (3 jours gratuits)" r="0,00 $US" />}
              {addons.length > 0 && <Row l={`Essais (${addons.length})`} r="0,00 $US" />}
              <div className="flex items-end justify-between border-t pt-3">
                <span className="font-semibold">Total</span>
                <span className="text-right">
                  <span className="block text-xs text-muted-foreground line-through">{usd(subtotal + ICANN)}</span>
                  <span className="text-xl font-bold">{usd(total)}</span>
                </span>
              </div>
              {plan === "hosting" && <p className="text-xs text-muted-foreground">Puis {usd(HOSTING)}/mois après 3 jours. Annulable à tout moment.</p>}
              <button onClick={pay} disabled={paying} className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-brand py-2.5 font-medium text-primary-foreground disabled:opacity-60">
                {paying && <Loader2 className="size-4 animate-spin" />} Paiement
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
