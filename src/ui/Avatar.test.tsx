import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Avatar } from './Avatar';

const look = { skinTone: 2, hairStyle: 3, hairColor: 4 };

describe('Avatar', () => {
  it('é uma imagem com label para o leitor de tela', async () => {
    await render(<Avatar {...look} accessibilityLabel="Seu personagem" />);
    expect(screen.getByRole('image', { name: 'Seu personagem' })).toBeOnTheScreen();
  });

  it('o tamanho vem da prop: uma caixa quadrada com o personagem em pixel art dentro', async () => {
    await render(<Avatar {...look} size={120} accessibilityLabel="Personagem" />);
    expect(screen.getByRole('image')).toHaveStyle({ width: 120, height: 120 });
    expect(screen.getByTestId('character-down-0')).toBeOnTheScreen();
  });

  it('vira para a direção pedida, para andar no mapa', async () => {
    await render(<Avatar {...look} facing="left" accessibilityLabel="Personagem" />);
    expect(screen.getByTestId('character-left-0')).toBeOnTheScreen();
  });

  it('tapa os olhos com as duas mãos quando pedido', async () => {
    const hands = () => screen.queryAllByTestId('avatar-hand', { includeHiddenElements: true });
    const { rerender } = await render(<Avatar {...look} accessibilityLabel="Personagem" />);
    expect(hands()).toHaveLength(0);
    await rerender(<Avatar {...look} coverEyes accessibilityLabel="Personagem" />);
    expect(hands()).toHaveLength(2);
  });

  it('índice fora da faixa não quebra a tela', async () => {
    await render(
      <Avatar skinTone={9} hairStyle={-1} hairColor={6} accessibilityLabel="Personagem" />,
    );
    expect(screen.getByRole('image', { name: 'Personagem' })).toBeOnTheScreen();
  });

  it('no círculo do ranking: redondo, azul-claro e com o contorno preto quando pedido', async () => {
    const { rerender } = await render(
      <Avatar {...look} round size={40} accessibilityLabel="Bia" />,
    );
    expect(screen.getByRole('image', { name: 'Bia' })).toHaveStyle({
      width: 40,
      height: 40,
      borderRadius: tokens.radius.pill,
      backgroundColor: tokens.color.selected,
      overflow: 'hidden',
    });
    await rerender(<Avatar {...look} round outlined size={32} accessibilityLabel="Você" />);
    expect(screen.getByRole('image', { name: 'Você' })).toHaveStyle({
      borderWidth: tokens.size.sealBorder,
      borderColor: tokens.color.gameOutline,
    });
  });
});
