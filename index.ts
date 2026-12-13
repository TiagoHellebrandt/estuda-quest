// Primeira importação, antes de tudo: o msw usa BroadcastChannel, Event, EventTarget, MessageEvent e
// CloseEvent ao carregar, e o Hermes do Expo Go não tem nenhum deles. O App já traz o msw (via
// src/api/hintStream.ts), então o polyfill não pode esperar o mock/native.
import './mock/polyfills';

import { registerRootComponent } from 'expo';

import App from './src/app/App';
import { startMockServer } from './mock/native';

// A API é simulada dentro do app (docs/DATA-API.md): o mock sobe antes da primeira chamada.
startMockServer();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
