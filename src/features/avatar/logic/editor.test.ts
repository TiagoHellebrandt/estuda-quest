import { cycleOption, isUnlocked, sanitize, type AvatarDraft, type OutfitItem } from './editor';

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
