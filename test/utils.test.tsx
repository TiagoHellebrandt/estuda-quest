import { render } from '@testing-library/react-native';
import { ActivityIndicator, View } from 'react-native';

import { Block, MeResponse } from '../src/domain/schemas';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../mock/core/db';
import { resetMock } from '../mock/msw';
import { createTestServices, hasSpinner, holdApiReads } from './utils';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('hasSpinner', () => {
  it('acha o ActivityIndicator pelo tipo, em qualquer lugar da árvore', async () => {
    await render(
      <View>
        <View>
          <ActivityIndicator />
        </View>
      </View>,
    );
    expect(hasSpinner()).toBe(true);
  });

  it('sem ActivityIndicator, não acha nada', async () => {
    await render(<View testID="vazio" />);
    expect(hasSpinner()).toBe(false);
  });
});

describe('holdApiReads', () => {
  it('com um caminho, segura só ele; as outras leituras seguem', async () => {
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    const release = holdApiReads('/me');
    let meDone = false;
    const me = services.http
      .request({ method: 'GET', path: '/me', schema: MeResponse })
      .then(() => {
        meDone = true;
      });
    await services.http.request({ method: 'GET', path: '/blocks/next', schema: Block });
    expect(meDone).toBe(false);
    release();
    await me;
    expect(meDone).toBe(true);
  });
});
