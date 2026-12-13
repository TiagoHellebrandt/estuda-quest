import { render, screen } from '@testing-library/react-native';

import App from '../src/app/App';

describe('App', () => {
  it('renderiza a tela inicial com o nome do app', async () => {
    await render(<App />);

    expect(await screen.findByText('Estuda Quest')).toBeOnTheScreen();
  });
});
