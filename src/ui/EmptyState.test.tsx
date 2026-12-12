import { fireEvent, render, screen } from '@testing-library/react-native';

import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('mostra título e mensagem, com o título como cabeçalho', async () => {
    await render(<EmptyState icon="search" title="Nenhum aluno" message="Tente outro nome." />);
    expect(screen.getByRole('header', { name: 'Nenhum aluno' })).toBeOnTheScreen();
    expect(screen.getByText('Tente outro nome.')).toBeOnTheScreen();
  });

  it('o ícone é decorativo: fica fora do leitor de tela', async () => {
    await render(<EmptyState icon="search" title="Vazio" />);
    expect(screen.queryByRole('image')).toBeNull();
  });

  it('a ação opcional vira botão com label', async () => {
    const onPress = jest.fn();
    await render(
      <EmptyState
        icon="people"
        title="Você ainda não segue ninguém"
        action={{ label: 'Buscar alunos', accessibilityLabel: 'Buscar alunos', onPress }}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Buscar alunos' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('sem ação, não há botão', async () => {
    await render(<EmptyState icon="search" title="Vazio" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
