export type CatalogItem = { id: string; level: number };

// Uma roupa por nível, do 2 ao 8. Os nomes ficam em src/content; roupas novas podem vir
// em versões futuras do app ou pelo back-end (ADR, extras).
export const OUTFITS: readonly CatalogItem[] = [2, 3, 4, 5, 6, 7, 8].map((level, index) => ({
  id: `outfit-${index + 1}`,
  level,
}));

/** XP para ir do nível N para o N + 1: (N + 1) × 100. */
export const xpToNext = (level: number): number => (level + 1) * 100;

export const levelFromXp = (xp: number): number => levelProgress(xp).level;

export const unlockedItems = (level: number, catalog: readonly CatalogItem[]): string[] =>
  catalog.filter((item) => item.level <= level).map((item) => item.id);

/** A roupa que o nível libera, ou null quando a coleção acabou. */
export const itemForLevel = (level: number, catalog: readonly CatalogItem[]): string | null =>
  catalog.find((item) => item.level === level)?.id ?? null;

/** As roupas liberadas depois do nível visto, até o novo (o aluno pode pular mais de um nível). */
export const itemsBetween = (
  fromLevel: number,
  toLevel: number,
  catalog: readonly CatalogItem[],
): string[] =>
  catalog.filter((item) => item.level > fromLevel && item.level <= toLevel).map((item) => item.id);

export type LevelProgress = { level: number; current: number; needed: number };

/** Nível, XP já feito dentro dele e quanto ele pede para subir: a barra do perfil. */
export function levelProgress(xp: number): LevelProgress {
  let level = 1;
  let rest = xp;
  while (rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level += 1;
  }
  return { level, current: rest, needed: xpToNext(level) };
}

/** XP total para chegar ao nível (o nível 1 começa no 0). */
export const xpForLevel = (level: number): number => {
  let total = 0;
  for (let n = 1; n < level; n += 1) total += xpToNext(n);
  return total;
};

/** Quanto XP ainda falta, do XP de agora, para chegar ao nível; nunca negativo. */
export const xpUntil = (xp: number, level: number): number => Math.max(0, xpForLevel(level) - xp);

/** A próxima roupa acima do nível, ou null quando a coleção acabou. */
export const nextItem = (level: number, catalog: readonly CatalogItem[]): CatalogItem | null =>
  catalog.find((item) => item.level > level) ?? null;

/** Quantas roupas do catálogo o servidor já liberou. */
export const ownedCount = (
  unlockedIds: readonly string[],
  catalog: readonly CatalogItem[],
): number => catalog.filter((item) => unlockedIds.includes(item.id)).length;

/** As roupas vestidas mais as novas, sem repetir. */
export const withEquipped = (equipped: readonly string[], items: readonly string[]): string[] => [
  ...new Set([...equipped, ...items]),
];
