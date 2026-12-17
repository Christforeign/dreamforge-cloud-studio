import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { Nav } from "@/components/Nav";
export const Route = createFileRoute("/studio")({
  head: () => ({ meta: [
    { title: "Builder IA — 1hub" },
    { name: "description", content: "Le builder IA de 1hub arrive bientôt pour vous aider à créer votre site." },
    { property: "og:title", content: "Builder IA — 1hub" },
    { property: "og:description", content: "La création assistée par IA : bientôt disponible sur 1hub." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }), component: Studio,
});
function Studio() {
  return <div className="min-h-screen"><Nav /><main className="mx-auto max-w-2xl px-4 py-24 text-center"><Sparkles className="mx-auto size-10 text-primary" /><span className="mt-6 inline-block rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">Bientôt disponible</span><h1 className="mt-6 text-4xl font-bold">Vos idées. Votre futur site.</h1><p className="mt-4 text-muted-foreground">Le builder IA de 1hub est en préparation. La génération de sites et la publication ne sont pas encore ouvertes.</p><button disabled className="mt-8 rounded-lg bg-secondary px-5 py-3 text-sm text-muted-foreground">Créer avec l’IA — bientôt disponible</button><div className="mt-6"><Link to="/" className="text-sm text-primary hover:underline">Découvrir les offres</Link></div></main></div>;
}
