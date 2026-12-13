import { OUTFITS } from '@/domain/level';

import { OUTFIT_SLOTS, toOutfitItems } from './catalog';

describe('toOutfitItems', () => {
  it('toda roupa do catálogo do domínio tem lugar no corpo', () => {
    for (const item of OUTFITS) expect(OUTFIT_SLOTS[item.id]).toBeDefined();
  });

  it('junta id, nível, nome e lugar, do jeito que o editor pede', () => {
    const items = toOutfitItems([{ id: 'outfit-2', level: 3 }], { 'outfit-2': 'Óculos' });
    expect(items).toEqual([{ id: 'outfit-2', level: 3, name: 'Óculos', slot: 'glasses' }]);
  });

  it('sem nome no pt-BR, mostra o id', () => {
    expect(toOutfitItems([{ id: 'outfit-1', level: 2 }], {})[0]?.name).toBe('outfit-1');
  });

  it('roupa sem lugar conhecido fica fora, em vez de ir para a cabeça', () => {
    const items = toOutfitItems(
      [
        { id: 'outfit-1', level: 2 },
        { id: 'outfit-99', level: 9 },
      ],
      {},
    );
    expect(items.map((item) => item.id)).toEqual(['outfit-1']);
  });
});
