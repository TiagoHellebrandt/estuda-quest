import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { avatarText } from '../../../content/pt-BR.extras';
import type { AvatarDraft, OutfitItem } from '../logic/editor';
import { CreateAvatarScreen } from './CreateAvatarScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const CATALOG: readonly OutfitItem[] = [
  { id: 'bone', name: 'Boné', level: 2, slot: 'hat' },
  { id: 'coroa', name: 'Coroa', level: 5, slot: 'hat' },
  { id: 'oculos', name: 'Óculos', level: 3, slot: 'glasses' },
];
const initial: AvatarDraft = { skinTone: 0, hairStyle: 0, hairColor: 0, equippedItemIds: [] };

function setup(onSave = jest.fn().mockResolvedValue(undefined), onDone = jest.fn()) {
  return {
    onSave,
    onDone,
    view: renderIn(
      <CreateAvatarScreen
        initial={initial}
        catalog={CATALOG}
        unlockedItemIds={['bone', 'oculos']}
        onSave={onSave}
        onDone={onDone}
      />,
    ),
  };
}

describe('CreateAvatarScreen', () => {
  it('mostra o título e a prévia do personagem', async () => {
    await setup().view;
    expect(screen.getByRole('header', { name: avatarText.title })).toBeOnTheScreen();
    expect(screen.getByRole('image', { name: avatarText.preview })).toBeOnTheScreen();
  });

  it('a prévia é o personagem em pixel art do protótipo, de frente, com 144 × 198', async () => {
    await setup().view;
    expect(screen.getByRole('image', { name: avatarText.preview })).toHaveStyle({
      width: 144,
      height: 198,
    });
    expect(screen.getByTestId('character-down-0')).toBeOnTheScreen();
  });

  it('escolher tom de pele, penteado e cor marca a opção como selecionada', async () => {
    await setup().view;
    await fireEvent.press(screen.getByRole('button', { name: avatarText.skin(3) }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.hairStyle(5) }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.hairColor(2) }));
    expect(screen.getByRole('button', { name: avatarText.skin(3) })).toBeSelected();
    expect(screen.getByRole('button', { name: avatarText.skin(1) })).not.toBeSelected();
    expect(screen.getByRole('button', { name: avatarText.hairStyle(5) })).toBeSelected();
    expect(screen.getByRole('button', { name: avatarText.hairColor(2) })).toBeSelected();
  });

  it('roupa bloqueada aparece com o nível, desabilitada, e não é vestida', async () => {
    await setup().view;
    const crown = screen.getByRole('button', { name: avatarText.lockedItem('Coroa', 5) });
    expect(crown).toBeDisabled();
    await fireEvent.press(crown);
    expect(crown).not.toBeSelected();
  });

  it('roupa liberada veste e tira', async () => {
    await setup().view;
    const cap = screen.getByRole('button', { name: avatarText.item('Boné') });
    await fireEvent.press(cap);
    expect(cap).toBeSelected();
    await fireEvent.press(cap);
    expect(cap).not.toBeSelected();
  });

  it('salvar manda o personagem escolhido e segue quando o servidor confirma', async () => {
    const { onSave, onDone, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: avatarText.skin(3) }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.item('Boné') }));
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    expect(onSave).toHaveBeenCalledWith({
      skinTone: 2,
      hairStyle: 0,
      hairColor: 0,
      equippedItemIds: ['bone'],
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('enquanto salva, o botão fica desabilitado', async () => {
    let finish: () => void = () => undefined;
    const onSave = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await setup(onSave).view;
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    expect(screen.getByRole('button', { name: avatarText.save })).toBeDisabled();
    await act(async () => finish());
    expect(screen.getByRole('button', { name: avatarText.save })).toBeEnabled();
  });

  it('se o servidor recusa, avisa e deixa tentar de novo', async () => {
    const onSave = jest.fn().mockRejectedValue(new Error('422'));
    const { onDone, view } = setup(onSave);
    await view;
    await fireEvent.press(screen.getByRole('button', { name: avatarText.save }));
    expect(screen.getByRole('alert')).toHaveAccessibleName(avatarText.saveError);
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: avatarText.save })).toBeEnabled();
  });
});
