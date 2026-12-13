import { OUTFIT_NAMES } from '@/content/pt-BR';
import { OUTFITS } from '@/domain/level';
import { toOutfitItems } from '@/features/avatar/logic/catalog';
import type { OutfitItem } from '@/features/avatar/logic/editor';

/** O catálogo do domínio com o nome do pt-BR e o lugar no corpo (feature avatar). */
export const AVATAR_CATALOG: readonly OutfitItem[] = toOutfitItems(OUTFITS, OUTFIT_NAMES);
