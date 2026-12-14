const expoPreset = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  maxWorkers: '50%',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^msw/node$': '<rootDir>/node_modules/msw/lib/node/index.js',
    '^yaml$': '<rootDir>/node_modules/yaml/dist/index.js',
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
