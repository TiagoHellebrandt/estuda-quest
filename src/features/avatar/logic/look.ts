// O editor do protótipo (Avatar.dc.html): as roupas em dois grupos de escolha única e o sorteio
// do visual. Puras: a tela só chama e desenha.
import type { AvatarDraft } from './editor';

/** Calça ou saia (Parte de baixo). Fica só na prévia: o contrato Avatar não guarda. */
export type Bottom = 'calca' | 'saia';

/** As opções de cada seletor do protótipo: 5 peles, 5 cabelos, 5 cores de cabelo e de roupa. */
export const PROTOTYPE_CHOICES = 5;

/**
 * O personagem salvo dentro das 5 opções do protótipo. O contrato aceita pele e cor do cabelo até
 * 5 e cabelo até 7; o que passa disso vira a última opção, para cada grupo ter uma marcada.
 */
export function withinPrototype(draft: AvatarDraft): AvatarDraft {
  const last = PROTOTYPE_CHOICES - 1;
  return {
    ...draft,
    skinTone: Math.min(draft.skinTone, last),
    hairStyle: Math.min(draft.hairStyle, last),
    hairColor: Math.min(draft.hairColor, last),
  };
}

/** Roupa especial: bolsa de explorador (nível 3) e jaleco de química (nível 7). */
export const SPECIAL_OUTFITS: readonly string[] = ['outfit-2', 'outfit-6'];

/** Acessório: óculos (4), tênis (5), cachecol (6) e coroa (8). O boné do nível 2 é o "Boné" do Cabelo. */
export const ACCESSORIES: readonly string[] = ['outfit-3', 'outfit-4', 'outfit-5', 'outfit-7'];

/** A roupa vestida do grupo, ou null (Nenhuma). */
export function chosenInGroup(draft: AvatarDraft, group: readonly string[]): string | null {
  return draft.equippedItemIds.find((id) => group.includes(id)) ?? null;
}

/**
 * Toque numa roupa do grupo: veste só ela no grupo (as de outros grupos ficam); null tira as do
 * grupo. Bloqueada, ou de fora do grupo, devolve o mesmo rascunho.
 */
export function pickInGroup(
  draft: AvatarDraft,
  group: readonly string[],
  itemId: string | null,
  unlockedIds: readonly string[],
): AvatarDraft {
  if (itemId !== null && (!group.includes(itemId) || !unlockedIds.includes(itemId))) return draft;
  const kept = draft.equippedItemIds.filter((id) => !group.includes(id));
  return { ...draft, equippedItemIds: itemId === null ? kept : [...kept, itemId] };
}

/** O selo sobre o céu: a roupa especial vestida, ou o visual básico. */
export function badgeOf(draft: AvatarDraft): string {
  return chosenInGroup(draft, SPECIAL_OUTFITS) ?? 'basic';
}

/** Só a roupa do nível seguinte diz quanto XP falta. */
export const nextLevelItem = (itemLevel: number, level: number): boolean => itemLevel === level + 1;

/** O visual sorteado: os índices das escolhas do protótipo e a parte de baixo. */
export type RandomLook = {
  skinTone: number;
  hairColor: number;
  shirtColor: number;
  hairStyle: number;
  bottom: Bottom;
};

/** Sortear visual: pele, cores de cabelo e roupa, cabelo e parte de baixo, como no protótipo. */
export function randomLook(random: () => number): RandomLook {
  const pick = (count: number) => Math.min(count - 1, Math.floor(random() * count));
  return {
    skinTone: pick(PROTOTYPE_CHOICES),
    hairColor: pick(PROTOTYPE_CHOICES),
    shirtColor: pick(PROTOTYPE_CHOICES),
    hairStyle: pick(PROTOTYPE_CHOICES),
    bottom: pick(2) === 1 ? 'saia' : 'calca',
  };
}
