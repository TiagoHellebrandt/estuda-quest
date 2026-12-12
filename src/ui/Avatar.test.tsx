import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { tokens } from '../theme/tokens';
import { Avatar } from './Avatar';

const look = { skinTone: 2, hairStyle: 3, hairColor: 4 };

describe('Avatar', () => {
  it('é uma imagem com label para o leitor de tela', async () => {
    await render(<Avatar {...look} accessibilityLabel="Seu personagem" />);
    expect(screen.getByRole('image', { name: 'Seu personagem' })).toBeOnTheScreen();
  });

  it('pinta pele e cabelo com as cores do índice do schema Avatar', async () => {
    await render(<Avatar {...look} accessibilityLabel="Personagem" />);
    expect(screen.getByTestId('avatar-head')).toHaveStyle({
      backgroundColor: tokens.avatar.skin[2],
    });
    expect(screen.getByTestId('avatar-hair')).toHaveStyle({
      backgroundColor: tokens.avatar.hair[4],
    });
  });

  it('cada um dos 8 penteados tem forma diferente', async () => {
    const shapes = new Set<string>();
    for (let hairStyle = 0; hairStyle < 8; hairStyle++) {
      const { unmount } = await render(
        <Avatar {...look} hairStyle={hairStyle} accessibilityLabel="Personagem" />,
      );
      shapes.add(JSON.stringify(StyleSheet.flatten(screen.getByTestId('avatar-hair').props.style)));
      await unmount();
    }
    expect(shapes.size).toBe(8);
  });

  it('o tamanho vem da prop', async () => {
    await render(<Avatar {...look} size={120} accessibilityLabel="Personagem" />);
    expect(screen.getByRole('image')).toHaveStyle({ width: 120, height: 120 });
  });

  it('índice fora da faixa não quebra a tela: usa o mais próximo', async () => {
    await render(
      <Avatar skinTone={9} hairStyle={-1} hairColor={6} accessibilityLabel="Personagem" />,
    );
    expect(screen.getByTestId('avatar-head')).toHaveStyle({
      backgroundColor: tokens.avatar.skin[5],
    });
    expect(screen.getByTestId('avatar-hair')).toHaveStyle({
      backgroundColor: tokens.avatar.hair[5],
    });
  });

  it('as roupas entram por cima, como filhos', async () => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    await render(
      <Avatar {...look} accessibilityLabel="Personagem">
        <Text>boné</Text>
      </Avatar>,
    );
    expect(screen.getByText('boné')).toBeOnTheScreen();
  });

  describe('virado para as 4 direções, para andar no mapa', () => {
    const eyes = () => screen.queryAllByTestId('avatar-eye', { includeHiddenElements: true });

    it('de frente (padrão), os dois olhos aparecem', async () => {
      await render(<Avatar {...look} accessibilityLabel="Personagem" />);
      expect(eyes()).toHaveLength(2);
    });

    it('de costas, sem olhos e com o cabelo cobrindo a cabeça', async () => {
      await render(<Avatar {...look} facing="up" accessibilityLabel="Personagem" />);
      expect(eyes()).toHaveLength(0);
      expect(screen.getByTestId('avatar-hair')).toHaveStyle({ height: 64 * 0.5 });
    });

    it('de lado, um olho só, do lado para onde anda', async () => {
      const { rerender } = await render(
        <Avatar {...look} facing="left" accessibilityLabel="Personagem" />,
      );
      expect(eyes()).toHaveLength(1);
      expect(screen.getByTestId('avatar-head')).toHaveStyle({ justifyContent: 'flex-start' });
      await rerender(<Avatar {...look} facing="right" accessibilityLabel="Personagem" />);
      expect(eyes()).toHaveLength(1);
      expect(screen.getByTestId('avatar-head')).toHaveStyle({ justifyContent: 'flex-end' });
    });
  });

  describe('tapando os olhos, enquanto o aluno digita a senha', () => {
    it('as mãos cobrem os olhos', async () => {
      await render(<Avatar {...look} coverEyes accessibilityLabel="Personagem" />);
      const hands = screen.getAllByTestId('avatar-hand', { includeHiddenElements: true });
      expect(hands).toHaveLength(2);
      for (const hand of hands) {
        expect(hand).toHaveStyle({ backgroundColor: tokens.avatar.skin[2] });
      }
    });

    it('sem coverEyes, nada de mãos', async () => {
      await render(<Avatar {...look} accessibilityLabel="Personagem" />);
      expect(screen.queryAllByTestId('avatar-hand', { includeHiddenElements: true })).toHaveLength(
        0,
      );
    });
  });
});
