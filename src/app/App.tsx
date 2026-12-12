import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { asyncStorage } from '@/lib/asyncStorage';
import { expoSecureStorage } from '@/lib/expoSecureStorage';
import { createNetInfoNetwork } from '@/lib/netInfoNetwork';
import { consoleReporter } from '@/lib/reporter';
import { interFonts } from '@/theme';

import { AppRoot } from './AppRoot';
import { createServices } from './services';

export default function App() {
  const [fontsLoaded] = useFonts(interFonts);
  const [services] = useState(() =>
    createServices({
      fetch: (url, init) => fetch(url, init),
      secure: expoSecureStorage,
      storage: asyncStorage,
      network: createNetInfoNetwork(),
      reporter: consoleReporter,
    }),
  );
  if (!fontsLoaded) return null;
  return (
    <>
      <AppRoot services={services} />
      <StatusBar style="dark" />
    </>
  );
}
