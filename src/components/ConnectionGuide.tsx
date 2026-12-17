import { useState } from "react";
import { Github, Link2, UploadCloud } from "lucide-react";

export function ConnectionGuide({ domain }: { domain: string }) {
  const [choice, setChoice] = useState<"url" | "zip" | "github">("url");
  const [url, setUrl] = useState("");
  const [checked, setChecked] = useState(false);
  const valid = (() => { try { return new URL(url).protocol === "https:"; } catch { return false; } })();
  return <div className="mt-6 space-y-4">
    <h3 className="font-semibold">Comment souhaitez-vous connecter votre site ?</h3>
    <p className="break-all font-mono text-sm text-primary">{domain}</p>
    <p className="text-sm text-muted-foreground">Aperçu du parcours après achat. Aucun paiement ni raccordement n’a été effectué.</p>
    <div className="grid gap-2 sm:grid-cols-3">{([ ["url", "Site déjà en ligne", Link2], ["zip", "Fichier ZIP", UploadCloud], ["github", "Projet GitHub", Github] ] as const).map(([key, title, Icon]) => <button key={key} onClick={() => { setChoice(key); setChecked(false); }} aria-pressed={choice === key} className={`rounded-lg border p-3 text-left text-sm ${choice === key ? "border-primary bg-accent" : "hover:bg-secondary"}`}><Icon className="mb-2 size-4 text-neon" />{title}</button>)}</div>
    {choice === "url" ? <div className="space-y-3 rounded-xl border p-4">
      <label className="block text-sm">Adresse actuelle de votre site<input type="url" value={url} onChange={(e) => { setUrl(e.target.value); setChecked(false); }} placeholder="https://votre-site-existant.example" className="mt-2 w-full rounded-lg border bg-background p-2" /></label>
      <button onClick={() => setChecked(true)} className="rounded-lg border px-3 py-2 text-sm">Vérifier le format du lien</button>
      {checked && <p role="status" className="text-sm text-muted-foreground">{valid ? "Format HTTPS valide. Le site n’a pas été contacté et aucune connexion n’a été créée." : "Entrez une adresse complète commençant par https://."}</p>}
      <p className="text-sm text-muted-foreground">Connexion automatique : bientôt disponible. Une redirection ouvre l’adresse actuelle du site. Pour conserver votre adresse 1hub, l’hébergeur du site doit accepter ce sous-domaine ; une validation dans son espace peut être nécessaire.</p>
    </div> : <div className="rounded-xl border p-4"><p className="font-medium">Bientôt disponible</p><p className="mt-2 text-sm text-muted-foreground">{choice === "zip" ? "Le dépôt de fichiers ZIP et leur mise en ligne ne sont pas encore ouverts. Un site statique prêt à publier sera le premier format pris en charge." : "La connexion GitHub et la mise en ligne ne sont pas encore ouvertes. Les dépôts privés nécessiteront votre autorisation."}</p><button disabled className="mt-4 rounded-lg bg-secondary px-3 py-2 text-sm text-muted-foreground">{choice === "zip" ? "Importer un ZIP" : "Connecter GitHub"}</button></div>}
  </div>;
}
