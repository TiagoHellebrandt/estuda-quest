const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier');
const reactNative = require('eslint-plugin-react-native');

// Camadas de docs/ARCHITECTURE.md, seção 1: cada camada só importa das de dentro.
const FEATURES = [
  'auth',
  'block',
  'hint',
  'ranking',
  'missions',
  'profile',
  'map',
  'social',
  'settings',
];

const layerZones = [
  // Domínio: só Zod e o próprio domínio.
  {
    target: './src/domain',
    from: './src',
    except: ['./domain'],
    message: 'O domínio só importa Zod e o próprio domínio (ARCHITECTURE.md, seção 1).',
  },
  // Infraestrutura: só o domínio (e ela mesma).
  ...['api', 'lib', 'store'].map((layer) => ({
    target: `./src/${layer}`,
    from: ['./src/features', './src/ui', './src/theme', './src/app'],
    message: 'A infraestrutura não importa telas nem componentes (ARCHITECTURE.md, seção 1).',
  })),
  // Interface base: theme e tipos do domínio.
  ...['ui', 'theme'].map((layer) => ({
    target: `./src/${layer}`,
    from: ['./src/api', './src/store', './src/lib', './src/features', './src/app'],
    message: 'src/ui e src/theme não importam API, store nem features (ARCHITECTURE.md, seção 1).',
  })),
  // Funcionalidades: nunca outra feature diretamente.
  ...FEATURES.map((name) => ({
    target: `./src/features/${name}`,
    from: './src/features',
    except: [`./${name}`],
    message: 'Uma feature não importa o interior de outra (ARCHITECTURE.md, seção 1).',
  })),
  // Nada importa o app.
  {
    target: './src',
    from: './src/app',
    except: [],
    message: 'Nada importa src/app (ARCHITECTURE.md, seção 1).',
  },
];

module.exports = defineConfig([
  expoConfig,
  prettier,
  {
    ignores: ['node_modules/', '.expo/', 'dist/', 'coverage/', 'design-system/', 'devloop/'],
  },
  {
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
        node: true,
      },
    },
    plugins: { 'react-native': reactNative },
    rules: {
      'import/no-restricted-paths': ['error', { zones: layerZones }],
      'react-native/no-color-literals': 'error',
      'react-native/no-inline-styles': 'error',
    },
  },
  {
    // A zona "nada importa o app" não vale para o próprio app.
    files: ['src/app/**'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        { zones: layerZones.filter((zone) => zone.from !== './src/app') },
      ],
    },
  },
  {
    // Domínio puro: sem React, React Native, Expo, rede nem armazenamento.
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-native',
                'react-native-*',
                'expo',
                'expo-*',
                'expo/*',
                '@expo/*',
                '@react-native-async-storage/*',
                '@tanstack/*',
                'zustand',
                'zustand/*',
                'msw',
                'msw/*',
              ],
              message: 'O domínio é puro: só Zod e o próprio domínio (ARCHITECTURE.md, seção 1).',
            },
          ],
        },
      ],
    },
  },
  {
    // Cores e estilos soltos só dentro do theme (ARCHITECTURE.md, seção 5).
    files: ['src/theme/**'],
    rules: {
      'react-native/no-color-literals': 'off',
      'react-native/no-inline-styles': 'off',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      // Schema e tipo com o mesmo nome (`User` e `type User = z.infer<typeof User>`);
      // o próprio TypeScript já barra redeclaração de verdade.
      '@typescript-eslint/no-redeclare': 'off',
    },
  },
]);
