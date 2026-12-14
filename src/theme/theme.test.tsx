import { render, renderHook, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { appFonts } from './fonts';
import { makeStyles } from './makeStyles';
import { theme, type Theme } from './theme';
import { ThemeProvider } from './ThemeProvider';
import { tokens } from './tokens';
import { useTheme } from './useTheme';

describe('theme', () => {
  it('o tema padrão é feito dos tokens', () => {
    expect(theme.color).toBe(tokens.color);
    expect(theme.typography).toBe(tokens.typography);
    expect(theme.touchTarget).toBe(48);
  });

  it('useTheme sem provider devolve o tema padrão', async () => {
    const { result } = await renderHook(() => useTheme());
    expect(result.current).toBe(theme);
  });

  it('o ThemeProvider troca o tema sem mexer nos componentes', async () => {
    const dark: Theme = { ...theme, color: { ...theme.color, background: '#000000' } };
    const { result } = await renderHook(() => useTheme(), {
      wrapper: ({ children }) => <ThemeProvider theme={dark}>{children}</ThemeProvider>,
    });
    expect(result.current.color.background).toBe('#000000');
  });

  it('makeStyles gera o StyleSheet a partir do tema e reaproveita entre renderizações', async () => {
    const useStyles = makeStyles((t) => ({
      box: { backgroundColor: t.color.surface, padding: t.space[16] },
    }));
    const { result, rerender } = await renderHook(() => useStyles());
    const first = result.current;
    expect(first.box).toEqual({ backgroundColor: tokens.color.surface, padding: 16 });
    await rerender({});
    expect(result.current).toBe(first);
  });

  it('makeStyles recalcula quando o tema muda', async () => {
    const useStyles = makeStyles((t) => ({ box: { backgroundColor: t.color.background } }));
    const Probe = () => {
      const s = useStyles();
      return <Text>{String(s.box.backgroundColor)}</Text>;
    };
    const dark: Theme = { ...theme, color: { ...theme.color, background: '#111111' } };
    await render(
      <ThemeProvider theme={dark}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByText('#111111')).toBeOnTheScreen();
  });

  it('toda família usada nos estilos de texto está entre as fontes carregadas', () => {
    for (const style of Object.values(tokens.typography)) {
      expect(Object.keys(appFonts)).toContain(style.fontFamily);
    }
  });

  it('o app carrega a Pixelify Sans 500 do topo do resultado, além da Inter', () => {
    expect(Object.keys(appFonts)).toEqual(
      expect.arrayContaining(['Inter_400Regular', 'Inter_900Black', 'PixelifySans_500Medium']),
    );
  });
});
