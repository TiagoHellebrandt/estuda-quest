import { render, screen } from '@testing-library/react-native';

import App from '../App';

describe('App', () => {
  it('renderiza a tela inicial com o nome do app', async () => {
    await render(<App />);

    expect(screen.getByText('Estuda Quest')).toBeOnTheScreen();
  });
});
