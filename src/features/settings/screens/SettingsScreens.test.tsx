import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NotificationsScreen, type NotificationItem } from './NotificationsScreen';
import { SettingsScreen, type SettingsScreenProps } from './SettingsScreen';

// Textos, partes e estados de Configuracoes.dc.html e Notificacoes.dc.html.

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const toggle = (name: string) => screen.getByRole('switch', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));

function expectAllActionsLabelled() {
  const actions = [
    ...screen.queryAllByRole('button'),
    ...screen.queryAllByRole('switch'),
    ...screen.queryAllByRole('tab'),
    ...screen.queryAllByRole('radio'),
  ];
  expect(actions.length).toBeGreaterThan(0);
  for (const action of actions) {
    expect(action.props.accessibilityLabel).toEqual(expect.any(String));
    expect(action.props.accessibilityLabel.length).toBeGreaterThan(0);
  }
}

describe('SettingsScreen (S21)', () => {
  const setup = async (over: Partial<SettingsScreenProps> = {}) => {
    const handlers = {
      onChange: jest.fn(),
      onEditProfile: jest.fn(),
      onOpenPlan: jest.fn(),
      onOpenNotifications: jest.fn(),
      onLogout: jest.fn(),
      onBack: jest.fn(),
    };
    await renderIn(
      <SettingsScreen
        values={{ reduceMotion: false, sounds: true, streakReminder: true }}
        profile={{
          name: 'Tiago',
          level: 4,
          avatar: { skinTone: 1, hairStyle: 1, hairColor: 1, equippedItemIds: [] },
        }}
        plan={{ name: 'freemium', hintsPerDay: 3 }}
        version="1.0.0"
        {...handlers}
        {...over}
      />,
    );
    return handlers;
  };

  it('tem o cartão do aluno, com o nível, e o Editar', async () => {
    const handlers = await setup();
    expect(screen.getByRole('header', { name: 'Configurações' })).toBeOnTheScreen();
    await press('Editar personagem. Tiago, nível 4');
    expect(handlers.onEditProfile).toHaveBeenCalledTimes(1);
  });

  it('tem as seções na ordem do protótipo', async () => {
    await setup();
    const titles = screen.getAllByTestId('settings-section').map((s) => s.props.accessibilityLabel);
    expect(titles).toEqual(['Conta', 'Preferências', 'Plano', 'Privacidade', 'Sobre']);
  });

  it('tem as linhas e os textos do protótipo', async () => {
    await setup();
    for (const text of [
      'Nome e apelido',
      'E-mail',
      'Alterar senha',
      'Reduzir movimento',
      'Tira as animações do personagem, dos baús e dos pergaminhos',
      'Sons',
      'Lembrete do streak',
      'Às 20h, de segunda a sábado, se ainda não respondeu nada',
      'Notificações',
      'Ver avisos de streak, ranking e conquistas',
      'Freemium',
      '3 dicas da IA por dia',
      'Aparecer no ranking',
      'Seu apelido aparece para todos',
      'Quem pode me seguir',
      'Outros alunos só veem apelido, personagem, nível, streak, conquistas e posição.',
      'Contas bloqueadas',
      'Nenhuma',
      'Ajuda',
      'Termos e privacidade',
      'Versão',
      '1.0.0',
      'Sair da conta',
      'Excluir conta',
    ]) {
      expect(screen.getByText(text)).toBeOnTheScreen();
    }
    expectAllActionsLabelled();
  });

  it('o Premium não tem limite de dicas', async () => {
    await setup({ plan: { name: 'premium', hintsPerDay: null } });
    expect(screen.getByText('Premium')).toBeOnTheScreen();
    expect(screen.getByText('Dicas da IA sem limite')).toBeOnTheScreen();
  });

  it('cada chave mostra o estado e avisa a mudança', async () => {
    const handlers = await setup();
    expect(toggle('Reduzir movimento')).not.toBeChecked();
    expect(toggle('Sons')).toBeChecked();
    await fireEvent.press(toggle('Reduzir movimento'));
    await fireEvent.press(toggle('Sons'));
    await fireEvent.press(toggle('Lembrete do streak'));
    expect(handlers.onChange.mock.calls).toEqual([
      ['reduceMotion', true],
      ['sounds', false],
      ['streakReminder', false],
    ]);
  });

  it('lembrete desligado diz "Desligado"', async () => {
    await setup({ values: { reduceMotion: false, sounds: true, streakReminder: false } });
    expect(screen.getByText('Desligado')).toBeOnTheScreen();
  });

  it('a chave tem 48 dp de toque', async () => {
    await setup();
    const knob = toggle('Sons');
    const style = StyleSheet.flatten(knob.props.style);
    const slop = Number(knob.props.hitSlop);
    expect(Number(style.height) + 2 * slop).toBeGreaterThanOrEqual(48);
  });

  it('linhas em div e a têm 72 de altura; as que são botão no protótipo, 56', async () => {
    await setup();
    // Sobe da peça até a linha: o primeiro pai com altura mínima.
    const rowHeight = (node: ReturnType<typeof screen.getByText>) => {
      let current: typeof node | null = node;
      while (current) {
        const minHeight = StyleSheet.flatten(current.props.style)?.minHeight;
        if (typeof minHeight === 'number') return minHeight;
        current = current.parent;
      }
      return undefined;
    };
    for (const name of ['Reduzir movimento', 'Sons', 'Lembrete do streak', 'Aparecer no ranking']) {
      expect(rowHeight(toggle(name).parent ?? toggle(name))).toBe(72);
    }
    expect(rowHeight(button(/^Notificações/))).toBe(72);
    expect(rowHeight(button(/^Freemium/))).toBe(72);
    expect(rowHeight(screen.getByText('Versão'))).toBe(72);
    for (const name of [
      /^Nome e apelido/,
      /^E-mail/,
      /^Alterar senha/,
      /^Contas bloqueadas/,
      /^Ajuda/,
      /^Termos/,
    ]) {
      expect(rowHeight(button(name))).toBe(56);
    }
  });

  it('notificações, plano e voltar chamam quem está de fora', async () => {
    const handlers = await setup();
    await press(/^Notificações/);
    await press(/^Freemium/);
    await press('Voltar para o perfil');
    expect(handlers.onOpenNotifications).toHaveBeenCalledTimes(1);
    expect(handlers.onOpenPlan).toHaveBeenCalledTimes(1);
    expect(handlers.onBack).toHaveBeenCalledTimes(1);
  });

  it.each([
    /^Nome e apelido/,
    /^E-mail/,
    /^Alterar senha/,
    /^Contas bloqueadas/,
    /^Ajuda/,
    /^Termos e privacidade/,
    'Excluir conta',
  ])('%s ainda não existe, e a tela diz isso', async (name) => {
    await setup();
    await press(name);
    expect(screen.getByRole('alert')).toHaveTextContent('Ainda não disponível nesta versão.');
  });

  it('privacidade não muda, e a tela não finge que mudou', async () => {
    await setup();
    expect(toggle('Aparecer no ranking')).toBeChecked();
    await fireEvent.press(toggle('Aparecer no ranking'));
    expect(toggle('Aparecer no ranking')).toBeChecked();
    expect(screen.getByRole('alert')).toHaveTextContent('Ainda não disponível nesta versão.');
    const all = screen.getByRole('radio', { name: 'Todos' });
    const nobody = screen.getByRole('radio', { name: 'Ninguém' });
    await fireEvent.press(nobody);
    expect(all).toBeChecked();
    expect(nobody).not.toBeChecked();
  });

  it('sair pede confirmação, e o Cancelar fica', async () => {
    const handlers = await setup();
    await press('Sair da conta');
    expect(screen.getByRole('header', { name: 'Sair da conta?' })).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Se tiver resposta na fila sem internet, o app envia antes de sair. Seu progresso fica salvo na conta.',
      ),
    ).toBeOnTheScreen();
    await press('Cancelar');
    expect(handlers.onLogout).not.toHaveBeenCalled();
    await press('Sair da conta');
    await press('Sair');
    expect(handlers.onLogout).toHaveBeenCalledTimes(1);
  });
});

describe('NotificationsScreen (S22)', () => {
  const items: NotificationItem[] = [
    {
      id: 'n1',
      kind: 'streak',
      day: 'Hoje',
      title: 'Seu streak de 6 dias está em risco.',
      when: 'há 18 min',
      read: false,
    },
    {
      id: 'n2',
      kind: 'follower',
      day: 'Ontem',
      title: 'Caio Lima começou a seguir você.',
      when: 'ontem, 14h',
      read: true,
    },
  ];
  const setup = async (list: readonly NotificationItem[] = items) => {
    const handlers = { onMarkAllRead: jest.fn(), onOpenSettings: jest.fn(), onBack: jest.fn() };
    await renderIn(<NotificationsScreen items={list} {...handlers} />);
    return handlers;
  };
  const unreadLabel = 'Não lida. Seu streak de 6 dias está em risco. há 18 min';
  const readLabel = 'Caio Lima começou a seguir você. ontem, 14h';

  it('tem cabeçalho, filtro, grupos por dia e os avisos', async () => {
    await setup();
    expect(screen.getByRole('header', { name: 'Notificações' })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Todas' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Não lidas (1)' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Hoje' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Ontem' })).toBeOnTheScreen();
    expect(within(button(unreadLabel)).getByTestId('unread-dot')).toBeOnTheScreen();
    expect(within(button(readLabel)).queryByTestId('unread-dot')).toBeNull();
    expectAllActionsLabelled();
  });

  it('"Não lidas" mostra só o que falta ler', async () => {
    await setup();
    await fireEvent.press(screen.getByRole('tab', { name: 'Não lidas (1)' }));
    expect(button(unreadLabel)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: readLabel })).toBeNull();
    expect(screen.queryByRole('header', { name: 'Ontem' })).toBeNull();
  });

  it('marcar como lidas, voltar e a engrenagem chamam quem está de fora', async () => {
    const handlers = await setup();
    await press('Marcar como lidas');
    await press('Configurar notificações');
    await press('Voltar');
    expect(handlers.onMarkAllRead).toHaveBeenCalledTimes(1);
    expect(handlers.onOpenSettings).toHaveBeenCalledTimes(1);
    expect(handlers.onBack).toHaveBeenCalledTimes(1);
  });

  it('sem avisos, "Tudo em dia"', async () => {
    await setup([]);
    expect(screen.getByRole('header', { name: 'Tudo em dia' })).toBeOnTheScreen();
    expect(screen.getByText('Nenhuma notificação nova.')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Não lidas' })).toBeOnTheScreen();
  });
});
