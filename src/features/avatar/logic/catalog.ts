import type { CatalogItem } from '@/domain/level';

import type { OutfitItem, OutfitSlot } from './editor';

// Onde cada roupa do catálogo vai no corpo (uma por lugar). Boné e coroa disputam a cabeça;
// moletom e jaleco, o tronco. Roupa nova no domínio precisa de um lugar aqui.
export const OUTFIT_SLOTS: Readonly<Record<string, OutfitSlot>> = {
  'outfit-1': 'hat',
  'outfit-2': 'glasses',
  'outfit-3': 'shirt',
  'outfit-4': 'backpack',
  'outfit-5': 'cape',
  'outfit-6': 'shirt',
  'outfit-7': 'hat',
};

/**
 * O catálogo do domínio (id e nível) com o nome e o lugar, do jeito que o editor pede. Roupa sem
 * lugar conhecido fica fora: vesti-la num lugar qualquer desenharia a peça errada no corpo.
 */
export function toOutfitItems(
  catalog: readonly CatalogItem[],
  names: Readonly<Record<string, string>>,
): OutfitItem[] {
  return catalog.flatMap((item) => {
    const slot = OUTFIT_SLOTS[item.id];
    return slot ? [{ ...item, name: names[item.id] ?? item.id, slot }] : [];
  });
}
