const expoPreset = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  maxWorkers: '50%',
  // Recicla o worker que passa deste uso de memória entre um arquivo de teste e outro. Sem isso, a memória
  // acumulada pelos testes de tela estourou o heap no CI (exit 134, 14/12/2026).
  workerIdleMemoryLimit: '512MB',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^msw/node$': '<rootDir>/node_modules/msw/lib/node/index.js',
    '^yaml$': '<rootDir>/node_modules/yaml/dist/index.js',
  },
  // Cobertura sai com `--coverage` (o CI usa). O domínio guarda as regras de negócio feitas com teste primeiro;
  // medido em 14/12/2026: 99,66% instruções, 98,38% ramos, 100% funções e linhas. O limite fica abaixo disso.
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/**/*.d.ts'],
  coverageThreshold: {
    './src/domain/': { statements: 95, branches: 95, functions: 95, lines: 95 },
  },
  transform: {
    '\\.mjs$': 'babel-jest',
  },
  // O Jest não junta `haste` com o do preset: repetimos as plataformas do jest-expo. O mapa próprio deixa o
  // Jest achar os testes quando o projeto fica dentro de uma pasta `.git` (worktree dos gates periódicos).
  haste: {
    ...expoPreset.haste,
    hasteMapModulePath: require.resolve('./scripts/jest-haste-map.js'),
  },
};
