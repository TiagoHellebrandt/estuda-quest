import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import type { AvatarDraft, OutfitItem } from '../logic/editor';
import { CreateAvatarScreen } from './CreateAvatarScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

// O catálogo do app: nível 2 a 8, como no domínio.
const CATALOG: readonly OutfitItem[] = [
  { id: 'outfit-1', name: 'Boné azul', level: 2, slot: 'hat' },
  { id: 'outfit-2', name: 'Bolsa de explorador', level: 3, slot: 'backpack' },
  { id: 'outfit-3', name: 'Óculos de proteção', level: 4, slot: 'glasses' },
  { id: 'outfit-4', name: 'Tênis laranja', level: 5, slot: 'shoes' },
  { id: 'outfit-5', name: 'Cachecol listrado', level: 6, slot: 'scarf' },
  { id: 'outfit-6', name: 'Jaleco de química', level: 7, slot: 'shirt' },
  { id: 'outfit-7', name: 'Coroa de papel', level: 8, slot: 'hat' },
];
const initial: AvatarDraft = { skinTone: 1, hairStyle: 0, hairColor: 1, equippedItemIds: [] };

type Options = {
  onSave?: jest.Mock;
  onDone?: jest.Mock;
  random?: () => number;
  start?: AvatarDraft;
};

// Como no protótipo: nível 4 faltando 40 XP para o 5 (1400 pelo domínio), bolsa e óculos liberados.
function setup({
  onSave = jest.fn().mockResolvedValue(undefined),
  onDone = jest.fn(),
  random,
  start = initial,
}: Options = {}) {
  return {
    onSave,
    onDone,
    view: renderIn(
      <CreateAvatarScreen
        initial={start}
        catalog={CATALOG}
        unlockedItemIds={['outfit-1', 'outfit-2', 'outfit-3']}
        level={4}
        xp={1360}
        onSave={onSave}
        onDone={onDone}
        random={random}
      />,
    ),
  };
}

const radio = (name: string) => screen.getByRole('radio', { name });

describe('CreateAvatarScreen (Avatar.dc.html)', () => {
  it('cabeçalho sobre o céu: Fechar, Seu personagem e Sortear visual', async () => {
    await setup().view;
    expect(screen.getByRole('header', { name: 'Seu personagem' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sortear visual' })).toBeOnTheScreen();
    expect(screen.getByTestId('avatar-sky')).toBeOnTheScreen();
    expect(screen.getByTestId('avatar-sky')).toHaveStyle({
      backgroundColor: tokens.avatarEditor.sky,
    });
    // a grama do Criar avatar é mais escura que a das Boas-vindas (#5cc16b com a linha #2f9e44)
    expect(screen.getByTestId('avatar-grass', { includeHiddenElements: true })).toHaveStyle({
      backgroundColor: tokens.avatarEditor.grass,
      borderTopColor: tokens.avatarEditor.grassEdge,
    });
  });

  it('o personagem grande (144 × 198), o pequeno andando ao lado e o selo VISUAL BÁSICO', async () => {
    await setup().view;
    expect(screen.getByRole('image', { name: 'Prévia do seu personagem' })).toHaveStyle({
      width: 144,
      height: 198,
    });
    expect(screen.getByTestId('character-down-0')).toBeOnTheScreen();
    expect(screen.getByTestId('avatar-walker', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('VISUAL BÁSICO')).toBeOnTheScreen();
  });

  it('as seções na ordem do protótipo, com a nota das roupas', async () => {
    await setup().view;
    const titles = [
      'Pele',
      'Cabelo',
      'Cor do cabelo',
      'Cor da roupa',
      'Parte de baixo',
      'Roupa especial',
      'Acessório',
    ];
    for (const title of titles) expect(screen.getByText(title)).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Cada nível novo libera uma roupa. As bloqueadas mostram em que nível chegam.',
      ),
    ).toBeOnTheScreen();
  });

  it('cinco peles, cinco cores de cabelo e cinco de roupa, com nome', async () => {
    await setup().view;
    const names = [
      ['Pele clara', 'Pele média clara', 'Pele média', 'Pele morena', 'Pele escura'],
      ['Preto', 'Castanho', 'Loiro escuro', 'Ruivo', 'Roxo'],
      ['Azul', 'Roxo', 'Laranja', 'Lima', 'Rosa'],
    ];
    for (const name of names.flat()) expect(screen.getAllByRole('radio', { name })[0]).toBeTruthy();
    expect(radio('Pele média clara')).toBeChecked();
    expect(screen.getAllByRole('radio', { name: 'Castanho' })[0]).toBeChecked();
    expect(radio('Azul')).toBeChecked();
  });

  it('cabelo e parte de baixo em botões de texto: Curto, Longo, Coque, Cacheado, Boné; Calça, Saia', async () => {
    await setup().view;
    for (const name of ['Curto', 'Longo', 'Coque', 'Cacheado', 'Boné', 'Calça', 'Saia']) {
      expect(radio(name)).toBeOnTheScreen();
    }
    expect(radio('Curto')).toBeChecked();
    expect(radio('Calça')).toBeChecked();
    await fireEvent.press(radio('Cacheado'));
    await fireEvent.press(radio('Saia'));
    expect(radio('Cacheado')).toBeChecked();
    expect(radio('Curto')).not.toBeChecked();
    expect(radio('Saia')).toBeChecked();
  });

  it('escolher pele e cores marca a opção', async () => {
    await setup().view;
    await fireEvent.press(radio('Pele escura'));
    await fireEvent.press(radio('Ruivo'));
    await fireEvent.press(radio('Rosa'));
    expect(radio('Pele escura')).toBeChecked();
    expect(radio('Pele média clara')).not.toBeChecked();
    expect(radio('Ruivo')).toBeChecked();
    expect(radio('Rosa')).toBeChecked();
  });

  it('personagem salvo fora das 5 opções (pele 5, cabelo 7, cor 5) abre com uma opção marcada em cada grupo', async () => {
    await setup({ start: { skinTone: 5, hairStyle: 7, hairColor: 5, equippedItemIds: [] } }).view;
    for (const group of ['Pele', 'Cabelo', 'Cor do cabelo']) {
      const inGroup = within(screen.getByLabelText(group));
      expect(inGroup.getAllByRole('radio', { checked: true })).toHaveLength(1);
    }
    expect(radio('Pele escura')).toBeChecked();
    expect(radio('Boné')).toBeChecked();
    const hairColors = within(screen.getByLabelText('Cor do cabelo'));
    expect(hairColors.getByRole('radio', { name: 'Roxo' })).toBeChecked();
  });

  it('roupa especial: Nenhuma, Explorador e o jaleco bloqueado com o nível; o selo segue a roupa', async () => {
    await setup().view;
    expect(radio('Nenhuma')).toBeChecked();
    expect(screen.getByText('Jaleco · nível 7')).toBeOnTheScreen();
    await fireEvent.press(radio('Explorador'));
    expect(radio('Explorador')).toBeChecked();
    expect(screen.getByText('BOLSA DE EXPLORADOR')).toBeOnTheScreen();
    await fireEvent.press(radio('Nenhuma'));
    expect(screen.getByText('VISUAL BÁSICO')).toBeOnTheScreen();
  });

  it('roupa bloqueada não é vestida: avisa em que nível chega e, na do nível seguinte, o XP que falta', async () => {
    await setup().view;
    const coat = radio('Jaleco de química, bloqueada até o nível 7');
    await fireEvent.press(coat);
    expect(coat).not.toBeChecked();
    expect(screen.getByText('O jaleco de química chega no nível 7.')).toBeOnTheScreen();
    await fireEvent.press(radio('Tênis laranja, bloqueada até o nível 5'));
    expect(screen.getByText('O tênis laranja chega no nível 5. Faltam 40 XP.')).toBeOnTheScreen();
    await fireEvent.press(radio('Coroa de papel, bloqueada até o nível 8'));
    expect(
      screen.getByText('A coroa de papel chega no nível 8, a última roupa da coleção.'),
    ).toBeOnTheScreen();
  });

  it('acessório: Nenhum, Óculos liberado e os bloqueados com o nível', async () => {
    await setup().view;
    expect(radio('Nenhum')).toBeChecked();
    for (const text of ['Tênis · nível 5', 'Cachecol · nível 6', 'Coroa · nível 8']) {
      expect(screen.getByText(text)).toBeOnTheScreen();
    }
    await fireEvent.press(radio('Óculos'));
    expect(radio('Óculos')).toBeChecked();
    expect(radio('Nenhum')).not.toBeChecked();
  });

  it('Sortear visual troca pele, cabelo, cores e parte de baixo', async () => {
    await setup({ random: () => 0.99 }).view;
    await fireEvent.press(screen.getByRole('button', { name: 'Sortear visual' }));
    expect(radio('Pele escura')).toBeChecked();
    expect(radio('Boné')).toBeChecked();
    expect(radio('Rosa')).toBeChecked();
    expect(radio('Saia')).toBeChecked();
    expect(screen.getAllByRole('radio', { name: 'Roxo' })[0]).toBeChecked();
  });

  it('Fechar segue para a trilha sem salvar', async () => {
    const { onSave, onDone, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
    expect(onSave).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('Começar a trilha manda o personagem do contrato (PUT /me/avatar) e segue quando o servidor confirma', async () => {
    const { onSave, onDone, view } = setup();
    await view;
    await fireEvent.press(radio('Pele média'));
    await fireEvent.press(radio('Boné'));
    await fireEvent.press(radio('Explorador'));
    await fireEvent.press(radio('Óculos'));
    await fireEvent.press(screen.getByRole('button', { name: 'Começar a trilha' }));
    expect(onSave).toHaveBeenCalledWith({
      skinTone: 2,
      hairStyle: 4,
      hairColor: 1,
      equippedItemIds: ['outfit-2', 'outfit-3'],
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('enquanto salva, Começar a trilha fica desabilitado', async () => {
    let finish: () => void = () => undefined;
    const onSave = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await setup({ onSave }).view;
    await fireEvent.press(screen.getByRole('button', { name: 'Começar a trilha' }));
    expect(screen.getByRole('button', { name: 'Começar a trilha' })).toBeDisabled();
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Começar a trilha' })).toBeEnabled();
  });

  it('se o servidor recusa, avisa e deixa tentar de novo', async () => {
    const onSave = jest.fn().mockRejectedValue(new Error('422'));
    const { onDone, view } = setup({ onSave });
    await view;
    await fireEvent.press(screen.getByRole('button', { name: 'Começar a trilha' }));
    expect(screen.getByRole('alert')).toHaveAccessibleName('Não deu para salvar. Tente de novo.');
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Começar a trilha' })).toBeEnabled();
  });
});
