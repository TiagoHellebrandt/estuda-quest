import { render, screen } from '@testing-library/react-native';
import { ActivityIndicator } from 'react-native';

import { tokens } from '../theme/tokens';
import { Skeleton } from './Skeleton';
import * as motion from './useReduceMotion';

describe('Skeleton', () => {
  afterEach(() => jest.restoreAllMocks());

  it('é um bloco cinza do tamanho pedido, com o raio de cartão', async () => {
    await render(<Skeleton width="100%" height={70} testID="sk" />);
    expect(screen.getByTestId('sk')).toHaveStyle({
      width: '100%',
      height: 70,
      backgroundColor: tokens.color.skeleton,
      borderRadius: tokens.radius.card,
    });
  });

  it('circular vira um círculo do tamanho da altura', async () => {
    await render(<Skeleton width={48} height={48} circle testID="sk" />);
    expect(screen.getByTestId('sk')).toHaveStyle({ borderRadius: 24 });
  });

  it('fica fora do leitor de tela: quem anuncia o carregamento é a tela', async () => {
    await render(<Skeleton width={10} height={10} testID="sk" />);
    const sk = screen.getByTestId('sk');
    expect(sk.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(sk.props.accessibilityElementsHidden).toBe(true);
  });

  it('não é spinner', async () => {
    await render(<Skeleton width={10} height={10} />);
    expect(screen.UNSAFE_queryByType(ActivityIndicator)).toBeNull();
  });

  it('com "reduzir movimento" fica parado, com opacidade cheia', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await render(<Skeleton width={10} height={10} testID="sk" />);
    expect(screen.getByTestId('sk')).toHaveStyle({ opacity: 1 });
  });
});
