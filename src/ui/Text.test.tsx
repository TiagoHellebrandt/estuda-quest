import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Text } from './Text';

describe('Text', () => {
  it('usa o estilo corpo e a cor de texto principal por padrão', async () => {
    await render(<Text>Olá</Text>);
    expect(screen.getByText('Olá')).toHaveStyle({
      ...tokens.typography.body,
      color: tokens.color.text,
    });
  });

  it('aplica a variante e a cor pedidas, sempre pelos tokens', async () => {
    await render(
      <Text variant="title" color="link">
        Título
      </Text>,
    );
    expect(screen.getByText('Título')).toHaveStyle({
      fontSize: 24,
      fontFamily: 'Inter_700Bold',
      color: tokens.color.link,
    });
  });

  it('o destaque sai em maiúsculas, com a sombra dura de texto', async () => {
    await render(<Text variant="highlight">Bloco perfeito</Text>);
    expect(screen.getByText('Bloco perfeito')).toHaveStyle({
      textTransform: 'uppercase',
      ...tokens.textShadow.highlight,
    });
  });

  it('título vira cabeçalho para o leitor de tela', async () => {
    await render(<Text variant="title">Missões do dia</Text>);
    expect(screen.getByRole('header', { name: 'Missões do dia' })).toBeOnTheScreen();
  });

  it('respeita o tamanho de fonte do sistema até 2 vezes', async () => {
    await render(<Text>Corpo</Text>);
    expect(screen.getByText('Corpo').props.maxFontSizeMultiplier).toBe(2);
  });
});
