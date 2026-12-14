import type { AvatarDraft } from './editor';
import {
  ACCESSORIES,
  PROTOTYPE_CHOICES,
  SPECIAL_OUTFITS,
  badgeOf,
  chosenInGroup,
  nextLevelItem,
  pickInGroup,
  randomLook,
  withinPrototype,
} from './look';

const draft: AvatarDraft = { skinTone: 1, hairStyle: 0, hairColor: 1, equippedItemIds: [] };
const unlocked = ['outfit-1', 'outfit-2', 'outfit-3'];

describe('grupos do protótipo (Avatar.dc.html)', () => {
  it('Roupa especial: bolsa de explorador e jaleco; Acessório: óculos, tênis, cachecol e coroa', () => {
    expect(SPECIAL_OUTFITS).toEqual(['outfit-2', 'outfit-6']);
    expect(ACCESSORIES).toEqual(['outfit-3', 'outfit-4', 'outfit-5', 'outfit-7']);
  });
});

describe('pickInGroup', () => {
  it('veste a roupa liberada do grupo', () => {
    expect(pickInGroup(draft, SPECIAL_OUTFITS, 'outfit-2', unlocked).equippedItemIds).toEqual([
      'outfit-2',
    ]);
  });

  it('uma por grupo: a nova troca a anterior do mesmo grupo e mantém a do outro', () => {
    const d = { ...draft, equippedItemIds: ['outfit-1', 'outfit-2', 'outfit-3'] };
    const withCoat = pickInGroup(d, SPECIAL_OUTFITS, 'outfit-6', [...unlocked, 'outfit-6']);
    expect(withCoat.equippedItemIds).toEqual(['outfit-1', 'outfit-3', 'outfit-6']);
  });

  it('Nenhuma (null) tira só as do grupo', () => {
    const d = { ...draft, equippedItemIds: ['outfit-2', 'outfit-3'] };
    expect(pickInGroup(d, ACCESSORIES, null, unlocked).equippedItemIds).toEqual(['outfit-2']);
  });

  it('roupa bloqueada não é vestida: o rascunho não muda', () => {
    expect(pickInGroup(draft, SPECIAL_OUTFITS, 'outfit-6', unlocked)).toBe(draft);
  });

  it('roupa de fora do grupo não entra por ele', () => {
    expect(pickInGroup(draft, SPECIAL_OUTFITS, 'outfit-3', unlocked)).toBe(draft);
  });
});

describe('chosenInGroup', () => {
  it('a roupa vestida do grupo, ou null', () => {
    const d = { ...draft, equippedItemIds: ['outfit-1', 'outfit-3'] };
    expect(chosenInGroup(d, ACCESSORIES)).toBe('outfit-3');
    expect(chosenInGroup(d, SPECIAL_OUTFITS)).toBeNull();
  });
});

describe('badgeOf', () => {
  it('o selo sobre o céu segue a roupa especial: sem ela, o visual básico', () => {
    expect(badgeOf(draft)).toBe('basic');
    expect(badgeOf({ ...draft, equippedItemIds: ['outfit-3', 'outfit-2'] })).toBe('outfit-2');
    expect(badgeOf({ ...draft, equippedItemIds: ['outfit-6'] })).toBe('outfit-6');
  });
});

describe('nextLevelItem', () => {
  it('só a roupa do nível seguinte diz quanto XP falta', () => {
    expect(nextLevelItem(5, 4)).toBe(true);
    expect(nextLevelItem(6, 4)).toBe(false);
    expect(nextLevelItem(4, 4)).toBe(false);
  });
});

describe('randomLook', () => {
  it(`sorteia pele, cabelo, cores e parte de baixo entre as ${PROTOTYPE_CHOICES} opções do protótipo`, () => {
    expect(randomLook(() => 0)).toEqual({
      skinTone: 0,
      hairColor: 0,
      shirtColor: 0,
      hairStyle: 0,
      bottom: 'calca',
    });
    expect(randomLook(() => 0.99)).toEqual({
      skinTone: 4,
      hairColor: 4,
      shirtColor: 4,
      hairStyle: 4,
      bottom: 'saia',
    });
  });
});

describe('withinPrototype', () => {
  it('leva pele, cabelo e cor do cabelo de fora das 5 opções para a última opção', () => {
    const saved: AvatarDraft = {
      skinTone: 5,
      hairStyle: 7,
      hairColor: 5,
      equippedItemIds: ['outfit-2'],
    };
    expect(withinPrototype(saved)).toEqual({
      skinTone: PROTOTYPE_CHOICES - 1,
      hairStyle: PROTOTYPE_CHOICES - 1,
      hairColor: PROTOTYPE_CHOICES - 1,
      equippedItemIds: ['outfit-2'],
    });
  });

  it('o que já está entre as opções fica igual', () => {
    expect(withinPrototype(draft)).toEqual(draft);
  });
});
