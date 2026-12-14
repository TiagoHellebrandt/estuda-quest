import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { chromePath } from './chrome.mjs';
import { RECIPES, STEP_KINDS } from './screens.recipes.mjs';

const SCREENS_DIR = join(__dirname, '..', 'docs', 'prototype', 'screens');

const INITIAL = [
  ['welcome', 'BoasVindas'],
  ['login', 'Entrar'],
  ['avatar', 'Avatar'],
  ['map', 'Trilha'],
  ['question', 'PerguntaAberta'],
  ['wrong', 'PerguntaErrou'],
  ['hint', 'PerguntaDica'],
  ['result', 'Resultado'],
  ['missions', 'Missoes'],
  ['ranking', 'RankingNovo'],
  ['profile', 'PerfilNovo'],
  ['plan', 'Plano'],
  ['level-up', 'SubiuNivel'],
  ['level-up-max', 'SubiuNivelMax'],
  ['profile-streak', 'Perfil'],
  ['streak-lost', 'StreakPerdido'],
  ['achievements', 'ConquistasNovo'],
  ['achievements-some', 'Conquistas'],
] as const;

describe('receitas do npm run screens', () => {
  it.each(INITIAL)('tem a receita %s com o protótipo %s', (name, prototype) => {
    expect(RECIPES[name]?.prototype).toBe(prototype);
  });

  it.each(Object.entries(RECIPES))(
    'a receita %s aponta para um protótipo que existe',
    (_, recipe) => {
      expect(existsSync(join(SCREENS_DIR, `${recipe.prototype}.png`))).toBe(true);
    },
  );

  it.each(Object.entries(RECIPES))('a receita %s tem passos conhecidos', (_, recipe) => {
    expect(recipe.steps.length).toBeGreaterThan(0);
    for (const step of recipe.steps) {
      const kinds = Object.keys(step);
      expect(kinds).toHaveLength(1);
      expect(STEP_KINDS).toContain(kinds[0]);
    }
  });

  it('usa nomes de arquivo em minúsculas, sem espaço', () => {
    for (const name of Object.keys(RECIPES)) {
      expect(name).toMatch(/^[a-z][a-z0-9-]*$/);
    }
  });
});

describe('Chrome do npm run screens', () => {
  it('usa o CHROME_PATH quando ele existe', () => {
    expect(chromePath({ CHROME_PATH: '/opt/chrome' }, () => false)).toBe('/opt/chrome');
  });

  it('sem CHROME_PATH, acha o Chrome do macOS quando o do Linux não existe', () => {
    const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    expect(chromePath({}, (path: string) => path === mac)).toBe(mac);
    expect(chromePath({}, (path: string) => path === '/usr/bin/google-chrome')).toBe(
      '/usr/bin/google-chrome',
    );
  });
});
