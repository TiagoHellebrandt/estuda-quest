import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { settingsText } from '../../../content/pt-BR.extras';
import { NotificationsScreen, type NotificationItem } from './NotificationsScreen';
import { SettingsScreen, type SettingsValues } from './SettingsScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

// Toda ação da tela tem label e área de toque de 48 dp.
function expectAllActionsLabelled() {
  const actions = [...screen.queryAllByRole('button'), ...screen.queryAllByRole('switch')];
  expect(actions.length).toBeGreaterThan(0);
  for (const action of actions) {
    expect(action.props.accessibilityLabel).toEqual(expect.any(String));
    expect(action.props.accessibilityLabel.length).toBeGreaterThan(0);
  }
}

describe('SettingsScreen (S21)', () => {
  const values: SettingsValues = { streakReminder: true, dailyMissions: false, sounds: true };
  const setup = () => {
    const handlers = { onChange: jest.fn(), onOpenPlan: jest.fn(), onLogout: jest.fn() };
    return { handlers, view: renderIn(<SettingsScreen values={values} {...handlers} />) };
  };

  it('renderiza com labels', async () => {
    await setup().view;
    expect(screen.getByRole('header', { name: settingsText.title })).toBeOnTheScreen();
    expectAllActionsLabelled();
  });

  it('cada chave mostra o estado e avisa a mudança', async () => {
    const { handlers, view } = setup();
    await view;
    const reminder = screen.getByRole('switch', { name: settingsText.streakReminder });
    expect(reminder).toBeChecked();
    expect(screen.getByRole('switch', { name: settingsText.dailyMissions })).not.toBeChecked();
    await fireEvent(reminder, 'valueChange', false);
    expect(handlers.onChange).toHaveBeenCalledWith('streakReminder', false);
  });

  it('a linha da chave tem 48 dp', async () => {
    await setup().view;
    expect(screen.getByTestId('setting-streakReminder')).toHaveStyle({ minHeight: 48 });
  });

  it('plano e sair chamam a tela de fora', async () => {
    const { handlers, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: settingsText.plan }));
    await fireEvent.press(screen.getByRole('button', { name: settingsText.logout }));
    expect(handlers.onOpenPlan).toHaveBeenCalledTimes(1);
    expect(handlers.onLogout).toHaveBeenCalledTimes(1);
  });

  it('explica que reduzir movimento segue o sistema', async () => {
    await setup().view;
    expect(screen.getByText(settingsText.reduceMotionNote)).toBeOnTheScreen();
  });
});

describe('NotificationsScreen (S22)', () => {
  const items: NotificationItem[] = [
    { id: 'n1', kind: 'streak', title: 'Seu streak está em 6 dias', when: 'Hoje', read: false },
    { id: 'n2', kind: 'follower', title: 'Bia começou a seguir você', when: 'Ontem', read: true },
  ];

  it('renderiza com labels, dizendo o que ainda não foi lido', async () => {
    await renderIn(<NotificationsScreen items={items} onMarkAllRead={jest.fn()} />);
    expect(screen.getByRole('header', { name: settingsText.notificationsTitle })).toBeOnTheScreen();
    expect(screen.getByLabelText(settingsText.notification(items[0]))).toBeOnTheScreen();
    expect(screen.getByLabelText(settingsText.notification(items[1]))).toBeOnTheScreen();
    expectAllActionsLabelled();
  });

  it('marcar todas como lidas', async () => {
    const onMarkAllRead = jest.fn();
    await renderIn(<NotificationsScreen items={items} onMarkAllRead={onMarkAllRead} />);
    await fireEvent.press(screen.getByRole('button', { name: settingsText.markAllRead }));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
  });

  it('tudo lido: sem o botão de marcar', async () => {
    await renderIn(
      <NotificationsScreen
        items={items.map((i) => ({ ...i, read: true }))}
        onMarkAllRead={jest.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: settingsText.markAllRead })).toBeNull();
  });

  it('sem notificações, mostra o estado vazio', async () => {
    await renderIn(<NotificationsScreen items={[]} onMarkAllRead={jest.fn()} />);
    expect(screen.getByRole('header', { name: settingsText.noNotifications })).toBeOnTheScreen();
  });
});
