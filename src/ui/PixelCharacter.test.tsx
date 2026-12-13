import { act, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { PixelCharacter } from './PixelCharacter';
import * as motion from './useReduceMotion';

const look = { skinTone: 2, hairStyle: 0, hairColor: 3, shirtColor: 1 };

// O react-native-svg entrega a cor ao nativo como { payload: 0xAARRGGBB }; aqui volta a hex.
const hexOf = (fill: unknown) => {
  const payload = (fill as { payload?: number } | undefined)?.payload;
  return payload === undefined ? '' : `#${(payload >>> 0).toString(16).padStart(8, '0').slice(2)}`;
};

const fills = () =>
  new Set(
    screen.container
      .queryAll((node) => node.type === 'RNSVGRect')
      .map((node) => hexOf(node.props.fill)),
  );

describe('PixelCharacter', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('é uma imagem com label para o leitor de tela, 16 × 22 pixels na largura pedida', async () => {
    await render(<PixelCharacter look={look} width={48} accessibilityLabel="Seu personagem" />);
    expect(screen.getByRole('image', { name: 'Seu personagem' })).toHaveStyle({
      width: 48,
      height: 66,
    });
  });

  it('pinta pele, cabelo e roupa com as cores do avatar', async () => {
    await render(<PixelCharacter look={look} accessibilityLabel="Personagem" />);
    const colors = fills();
    expect(colors).toContain(tokens.character.skin[2]!.toLowerCase());
    expect(colors).toContain(tokens.character.hair[3]!.toLowerCase());
    expect(colors).toContain(tokens.character.shirt[1]!.toLowerCase());
    expect(colors).toContain(tokens.character.outline.toLowerCase());
  });

  it('parado, mostra o quadro parado da direção', async () => {
    await render(<PixelCharacter look={look} facing="up" accessibilityLabel="Personagem" />);
    expect(screen.getByTestId('character-up-0')).toBeOnTheScreen();
  });

  it('andando, troca os 4 quadros do passo a cada 140 ms', async () => {
    jest.useFakeTimers();
    await render(
      <PixelCharacter look={look} facing="right" walking accessibilityLabel="Personagem" />,
    );
    expect(screen.getByTestId('character-right-1')).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(140));
    expect(screen.getByTestId('character-right-2')).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(140 * 3));
    expect(screen.getByTestId('character-right-1')).toBeOnTheScreen();
  });

  it('com reduzir movimento, não anima o passo', async () => {
    jest.useFakeTimers();
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await render(
      <PixelCharacter look={look} facing="down" walking accessibilityLabel="Personagem" />,
    );
    expect(screen.getByTestId('character-down-0')).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByTestId('character-down-0')).toBeOnTheScreen();
  });

  it('tapando os olhos, desenha as duas mãos', async () => {
    await render(<PixelCharacter look={look} coverEyes accessibilityLabel="Personagem" />);
    expect(screen.getAllByTestId('avatar-hand', { includeHiddenElements: true })).toHaveLength(2);
  });

  it('com o tênis, o sapato fica laranja', async () => {
    await render(
      <PixelCharacter
        look={{ ...look, equippedItemIds: ['outfit-4'] }}
        accessibilityLabel="Personagem"
      />,
    );
    expect(fills()).toContain(tokens.character.sneakers.toLowerCase());
    expect(fills()).not.toContain(tokens.character.shoes.toLowerCase());
  });
});
