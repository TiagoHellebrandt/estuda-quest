import AsyncStorage from '@react-native-async-storage/async-storage';

import type { KeyValueStorage } from './storage';

export const asyncStorage: KeyValueStorage = AsyncStorage;
