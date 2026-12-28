import type { Produit, Tri, LignePanier } from "./types.ts";
const formateur = new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF"});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom));
    case "aucun":
      return produits;
  }
}

export function estTri(valeur: string): valeur is Tri {
  return valeur === "aucun" || valeur === "prix-croissant" || valeur === "prix-decroissant" || valeur === "nom";
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(panier.map((l) => ({ id: l.produit.id, quantite: l.quantite })));
}

export function texteVersPanier(texte: string | null, catalogue: Produit[]): LignePanier[] {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte ?? "[]");
  } catch {
    return []; // texte abîmé : panier vide
  }
  if (!Array.isArray(donnees)) return [];

  const resultat: LignePanier[] = [];
  for (const d of donnees as unknown[]) {
    if (typeof d !== "object" || d === null || !("id" in d) || !("quantite" in d)) continue;
    const { id, quantite } = d;
    if (typeof quantite !== "number" || !Number.isInteger(quantite) || quantite < 1) continue;

    const produit = catalogue.find((p) => p.id === id);
    if (!produit || produit.stock === 0) continue;
    if (resultat.some((l) => l.produit.id === produit.id)) continue;

    resultat.push({ produit, quantite: Math.min(quantite, produit.stock) });
  }
  return resultat;
}