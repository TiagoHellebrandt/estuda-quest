import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { useStore } from 'zustand';

import { NotificationsScreen } from '@/features/settings/screens/NotificationsScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';

import { logout } from './logout';

/** S21 ligada às preferências do aparelho, ao plano (S17) e ao sair da conta. */
export function SettingsRoute({ navigation }: NativeStackScreenProps<RootStackParams, 'Settings'>) {
  const services = useServices();
  const values = useStore(services.settings, (s) => s.values);
  const change = useStore(services.settings, (s) => s.change);
  const [logoutBlocked, setLogoutBlocked] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function onLogout() {
    setLogoutBlocked(false);
    setLogoutFailed(false);
    try {
      // Saindo, o grupo de telas troca e esta tela some: só mexe no estado se não saiu.
      if (!(await logout(services))) setLogoutBlocked(true);
    } catch (error) {
      services.reporter.report(error, { where: 'logout' });
      setLogoutFailed(true);
    }
  }

  return (
    <SettingsScreen
      values={values}
      onChange={change}
      onOpenPlan={() => navigation.navigate('Plan')}
      onOpenNotifications={() => navigation.navigate('Notifications')}
      onLogout={() => void onLogout()}
      logoutBlocked={logoutBlocked}
      logoutFailed={logoutFailed}
      onBack={() => navigation.goBack()}
    />
  );
}

/** S22 é só tela: o contrato não tem rota de avisos, então a lista abre vazia. */
export function NotificationsRoute({
  navigation,
}: NativeStackScreenProps<RootStackParams, 'Notifications'>) {
  return (
    <NotificationsScreen
      items={[]}
      onMarkAllRead={() => undefined}
      onBack={() => navigation.goBack()}
    />
  );
}
