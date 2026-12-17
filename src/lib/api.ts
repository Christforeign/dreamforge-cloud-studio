// 1hub API layer. Every call targets the Node.js backend via fetch().
// Until a backend is reachable, calls fall back to realistic mock data.
const API_BASE = (import.meta.env['VITE_API_BASE'] as string | undefined) ?? "/api";

async function call<T>(path: string, init: RequestInit | undefined, fallback: () => T): Promise<T> {
  if (import.meta.env['VITE_API_BASE']) {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...init,
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return (await res.json()) as T;
  }
  await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
  return fallback();
}

export const DOMAIN = "1hub.site";
export const BACKEND_READY = Boolean(import.meta.env['VITE_API_BASE']);
const RESERVED = ["www", "admin", "api", "app", "mail", "dashboard", "studio"];
export function isValidSubdomain(name: string) {
  return name.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(name) && !RESERVED.includes(name);
}
export function checkoutTotal(plan: "domain" | "hosting", discount = 0) {
  const price = plan === "hosting" ? 5 : 2;
  return Math.round(price * (1 - Math.max(0, Math.min(1, discount))) * 100) / 100;
}
export type PublicSite = { name: string; subdomain: string; status: "online" | "stopped" };
export function visiblePublicSites(sites: PublicSite[]) {
  return sites.filter((site) => site.status === "online" && isValidSubdomain(site.subdomain));
}

export type Project = {
  id: string;
  name: string;
  subdomain: string;
  type: "web" | "bot";
  status: "online" | "stopped";
  ramUsed: number;
  ramMax: number;
};

export const api = {
  checkSubdomain: async (name: string): Promise<{ available: boolean; price: number }> => {
    if (!isValidSubdomain(name)) throw new Error("Nom invalide");
    if (!BACKEND_READY) throw new Error("Vérification bientôt disponible");
    return call(`/subdomains/check?name=${encodeURIComponent(name)}`, undefined, () => { throw new Error("Service indisponible"); });
  },
  publicSites: () => call<PublicSite[]>("/sites/public", undefined, () => []),
  listProjects: () =>
    call<Project[]>("/projects", undefined, () => [
      { id: "1", name: "Portfolio", subdomain: "monprojet", type: "web", status: "online", ramUsed: 320, ramMax: 512 },
      { id: "2", name: "Discord Bot", subdomain: "botdavut", type: "bot", status: "online", ramUsed: 470, ramMax: 512 },
      { id: "3", name: "Landing Test", subdomain: "promo-ete", type: "web", status: "stopped", ramUsed: 0, ramMax: 512 },
    ]),
  deploy: (body: Record<string, unknown>) =>
    call("/deployments", { method: "POST", body: JSON.stringify(body) }, () => ({ ok: true })),
  aiGenerate: (prompt: string) =>
    call("/ai/generate", { method: "POST", body: JSON.stringify({ prompt }) }, () => ({ html: mockSite(prompt) })),
  publish: (subdomain: string, html: string) =>
    call("/ai/publish", { method: "POST", body: JSON.stringify({ subdomain, html }) }, () => ({ ok: true })),
  adminClients: () =>
    call("/admin/clients", undefined, () => [
      { email: "davut@mail.com", plan: "Pro", subdomains: ["monprojet", "botdavut", "promo-ete"] },
      { email: "sarah.l@gmail.com", plan: "Starter", subdomains: ["sarah-shop"] },
      { email: "kevin.dev@proton.me", plan: "Pro", subdomains: ["kbot", "kgame"] },
      { email: "lina@outlook.fr", plan: "Starter", subdomains: ["lina-art"] },
    ]),
  saveAdmin: (section: string, body: unknown) =>
    call(`/admin/${section}`, { method: "PUT", body: JSON.stringify(body) }, () => ({ ok: true })),
};

function mockSite(prompt: string) {
  const title = prompt.slice(0, 60) || "Mon site";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;font-family:system-ui;background:#0b0b12;color:#eee}
.h{padding:80px 24px;text-align:center;background:linear-gradient(120deg,#7c3aed,#2563eb)}
h1{font-size:40px;margin:0 0 12px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;padding:32px}
.c{background:#161622;border:1px solid #2a2a3a;border-radius:12px;padding:20px}
button{background:#fff;color:#111;border:0;padding:12px 22px;border-radius:999px;font-weight:600}
</style></head><body><div class="h"><h1>${title.replace(/</g, "")}</h1><p>Généré par 1hub AI</p><button>Commencer</button></div>
<div class="g"><div class="c"><h3>Rapide</h3><p>Déployé en 30 secondes.</p></div><div class="c"><h3>Sécurisé</h3><p>SSL automatique.</p></div><div class="c"><h3>Évolutif</h3><p>Montez en puissance à tout moment.</p></div></div></body></html>`;
}
