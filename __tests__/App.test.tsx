import { render, screen } from '@testing-library/react-native';

import App from '../src/app/App';

describe('App', () => {
  it('renderiza a tela inicial com o primeiro passo das Boas-vindas', async () => {
    await render(<App />);

    expect(await screen.findByText('Cada pergunta vem num pergaminho')).toBeOnTheScreen();
  });
});
