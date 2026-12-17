import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Nav } from "@/components/Nav";
import { ConnectionGuide } from "@/components/ConnectionGuide";
import { DOMAIN } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Mes projets — 1hub" },
    { name: "description", content: "Préparez la connexion de votre site à une adresse en .1hub.site." },
    { property: "og:title", content: "Mes projets — 1hub" },
    { property: "og:description", content: "ZIP, GitHub ou site existant : découvrez les options de connexion à venir." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Dashboard,
});
function Dashboard() {
  const [open, setOpen] = useState(false);
  return <div className="min-h-screen"><Nav /><main className="mx-auto max-w-6xl px-4 py-10">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4"><div><h1 className="text-2xl font-bold">Mes projets</h1><p className="mt-2 text-sm text-muted-foreground">Vos adresses et connexions, bientôt réunies ici.</p></div><button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-gradient-brand px-3 py-2 text-sm text-primary-foreground"><Plus className="size-4 shrink-0" />Connecter un site</button></div>
    <div className="mt-8 rounded-xl border bg-card p-8 text-center"><h2 className="font-semibold">Hébergement et déploiement : bientôt disponibles</h2><p className="mt-2 text-sm text-muted-foreground">Aucun projet réel n’est chargé pour le moment. Découvrez le parcours de connexion sans envoyer de fichiers.</p></div>
  </main>{open && <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur"><div role="dialog" aria-modal="true" aria-label="Connecter un site" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-card p-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Connecter un site</h2><button onClick={() => setOpen(false)} aria-label="Fermer"><X className="size-5" /></button></div><ConnectionGuide domain={`votre-projet.${DOMAIN}`} /></div></div>}</div>;
}
