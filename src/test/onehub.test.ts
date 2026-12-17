import { describe, expect, it } from "vitest";
import { api, checkoutTotal, DOMAIN, isValidSubdomain, visiblePublicSites } from "@/lib/api";

describe("Règles 1hub", () => {
  it("utilise 1hub.site pour les adresses clients", () => expect(DOMAIN).toBe("1hub.site"));
  it("tarife l’adresse seule à 2 dollars", () => expect(checkoutTotal("domain")).toBe(2));
  it("tarife l’hébergement limité avec adresse à 5 dollars sans essai", () => expect(checkoutTotal("hosting")).toBe(5));
  it("refuse les noms DNS invalides et réservés", () => {
    for (const name of ["", "-site", "site-", "site.test", "admin", "a".repeat(64)]) expect(isValidSubdomain(name)).toBe(false);
    expect(isValidSubdomain("mon-site42")).toBe(true);
  });
  it("n’annonce pas une disponibilité fictive sans service", async () => {
    await expect(api.checkSubdomain("mon-site42")).rejects.toThrow("Vérification bientôt disponible");
  });
  it("affiche uniquement les sites publics actifs ayant une adresse valide", () => {
    expect(visiblePublicSites([
      { name: "Site actif", subdomain: "portfolio", status: "online" },
      { name: "Site arrêté", subdomain: "boutique", status: "stopped" },
      { name: "Adresse invalide", subdomain: "evil.example", status: "online" },
    ])).toEqual([{ name: "Site actif", subdomain: "portfolio", status: "online" }]);
  });
});
