import {
  MAX_EQUIPPED,
  cycleOption,
  isUnlocked,
  sanitize,
  toggleItem,
  type AvatarDraft,
  type OutfitItem,
} from './editor';

const CATALOG: readonly OutfitItem[] = [
  { id: 'bone', name: 'Boné', level: 2, slot: 'hat' },
  { id: 'coroa', name: 'Coroa', level: 5, slot: 'hat' },
  { id: 'oculos', name: 'Óculos', level: 3, slot: 'glasses' },
  { id: 'camisa', name: 'Camisa', level: 4, slot: 'shirt' },
  { id: 'capa', name: 'Capa', level: 6, slot: 'cape' },
  { id: 'cachecol', name: 'Cachecol', level: 7, slot: 'scarf' },
];
const item = (id: string) => CATALOG.find((i) => i.id === id)!;

const draft: AvatarDraft = { skinTone: 0, hairStyle: 0, hairColor: 0, equippedItemIds: [] };
const unlocked = ['bone', 'oculos', 'camisa', 'capa', 'cachecol'];

describe('toggleItem', () => {
  it('roupa bloqueada não pode ser vestida: o rascunho não muda', () => {
    expect(toggleItem(draft, item('coroa'), unlocked, CATALOG)).toBe(draft);
  });

  it('veste a roupa liberada e tira ao tocar de novo', () => {
    const on = toggleItem(draft, item('bone'), unlocked, CATALOG);
    expect(on.equippedItemIds).toEqual(['bone']);
    expect(toggleItem(on, item('bone'), unlocked, CATALOG).equippedItemIds).toEqual([]);
  });

  it('uma roupa por lugar: chapéu novo troca o anterior', () => {
    const withCap = toggleItem(draft, item('bone'), [...unlocked, 'coroa'], CATALOG);
    const withCrown = toggleItem(withCap, item('coroa'), [...unlocked, 'coroa'], CATALOG);
    expect(withCrown.equippedItemIds).toEqual(['coroa']);
  });

  it(`no máximo ${MAX_EQUIPPED} roupas, como no schema Avatar`, () => {
    let d = draft;
    for (const id of ['bone', 'oculos', 'camisa', 'capa'])
      d = toggleItem(d, item(id), unlocked, CATALOG);
    expect(d.equippedItemIds).toHaveLength(4);
    expect(toggleItem(d, item('cachecol'), unlocked, CATALOG)).toBe(d);
  });

  it('não altera o rascunho original', () => {
    const copy = { ...draft, equippedItemIds: [...draft.equippedItemIds] };
    toggleItem(draft, item('bone'), unlocked, CATALOG);
    expect(draft).toEqual(copy);
  });
});

describe('isUnlocked', () => {
  it('vale a lista de roupas liberadas do servidor', () => {
    expect(isUnlocked(item('bone'), unlocked)).toBe(true);
    expect(isUnlocked(item('coroa'), unlocked)).toBe(false);
  });
});

describe('sanitize', () => {
  it('tira do rascunho a roupa que não está mais liberada', () => {
    const d = { ...draft, equippedItemIds: ['bone', 'coroa'] };
    expect(sanitize(d, unlocked).equippedItemIds).toEqual(['bone']);
  });

  it('traz os índices para dentro dos limites do schema', () => {
    const d = { ...draft, skinTone: 9, hairStyle: -2, hairColor: 6 };
    expect(sanitize(d, unlocked)).toMatchObject({ skinTone: 5, hairStyle: 0, hairColor: 5 });
  });
});

describe('cycleOption', () => {
  it('anda pelas opções e volta ao começo', () => {
    expect(cycleOption(0, 6, 1)).toBe(1);
    expect(cycleOption(5, 6, 1)).toBe(0);
    expect(cycleOption(0, 8, -1)).toBe(7);
  });
});
