import { registerRootComponent } from 'expo';

import App from './App';
import { startMockServer } from './mock/native';

// A API é simulada dentro do app (docs/DATA-API.md): o mock sobe antes da primeira chamada.
startMockServer();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
