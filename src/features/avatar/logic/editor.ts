// Regras do editor de personagem (S05). Puras: a tela só chama e desenha.
// AvatarDraft tem a forma do schema Avatar do contrato; quando src/domain publicar o
// schema, este tipo passa a ser z.infer<typeof Avatar>.

export type AvatarDraft = {
  skinTone: number;
  hairStyle: number;
  hairColor: number;
  equippedItemIds: readonly string[];
};

export type OutfitSlot = 'hat' | 'glasses' | 'shirt' | 'cape' | 'scarf' | 'shoes' | 'backpack';

export type OutfitItem = { id: string; name: string; level: number; slot: OutfitSlot };

export const MAX_EQUIPPED = 4;
export const SKIN_TONES = 6;
export const HAIR_STYLES = 8;
export const HAIR_COLORS = 6;

export const isUnlocked = (item: OutfitItem, unlockedIds: readonly string[]) =>
  unlockedIds.includes(item.id);

// Toque numa roupa: veste ou tira, uma por lugar (o catálogo diz o lugar das já vestidas).
// Bloqueada, ou passando do máximo, devolve o mesmo rascunho.
export function toggleItem(
  draft: AvatarDraft,
  item: OutfitItem,
  unlockedIds: readonly string[],
  catalog: readonly OutfitItem[],
): AvatarDraft {
  if (!isUnlocked(item, unlockedIds)) return draft;
  if (draft.equippedItemIds.includes(item.id)) {
    return { ...draft, equippedItemIds: draft.equippedItemIds.filter((id) => id !== item.id) };
  }
  const slotOf = (id: string) => catalog.find((i) => i.id === id)?.slot;
  const kept = draft.equippedItemIds.filter((id) => slotOf(id) !== item.slot);
  if (kept.length >= MAX_EQUIPPED) return draft;
  return { ...draft, equippedItemIds: [...kept, item.id] };
}

const clamp = (value: number, count: number) => Math.min(count - 1, Math.max(0, Math.round(value)));

// Personagem que chega do servidor ou de uma versão antiga: índices nos limites e só roupa liberada.
export function sanitize(draft: AvatarDraft, unlockedIds: readonly string[]): AvatarDraft {
  return {
    skinTone: clamp(draft.skinTone, SKIN_TONES),
    hairStyle: clamp(draft.hairStyle, HAIR_STYLES),
    hairColor: clamp(draft.hairColor, HAIR_COLORS),
    equippedItemIds: draft.equippedItemIds
      .filter((id) => unlockedIds.includes(id))
      .slice(0, MAX_EQUIPPED),
  };
}

export const cycleOption = (value: number, count: number, delta: number) =>
  (((value + delta) % count) + count) % count;
