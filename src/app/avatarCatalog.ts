import { OUTFIT_NAMES } from '@/content/pt-BR';
import { OUTFITS } from '@/domain/level';
import type { OutfitItem, OutfitSlot } from '@/features/avatar/logic/editor';

// Onde cada roupa do catálogo vai no corpo (uma por lugar). Boné e coroa disputam a cabeça;
// moletom e jaleco, o tronco.
const SLOTS: Readonly<Record<string, OutfitSlot>> = {
  'outfit-1': 'hat',
  'outfit-2': 'glasses',
  'outfit-3': 'shirt',
  'outfit-4': 'backpack',
  'outfit-5': 'cape',
  'outfit-6': 'shirt',
  'outfit-7': 'hat',
};

/** O catálogo do domínio (id e nível) com o nome do pt-BR e o lugar, do jeito que o editor pede. */
export const AVATAR_CATALOG: readonly OutfitItem[] = OUTFITS.map((item) => ({
  ...item,
  name: OUTFIT_NAMES[item.id] ?? item.id,
  slot: SLOTS[item.id] ?? 'hat',
}));
