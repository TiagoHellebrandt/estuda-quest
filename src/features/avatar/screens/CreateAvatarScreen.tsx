import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { avatarText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import { Avatar } from '../../../ui/Avatar';
import { Button } from '../../../ui/Button';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';
import { OptionSwatch } from '../components/OptionSwatch';
import { OutfitButton } from '../components/OutfitButton';
import { OutfitLayer } from '../components/OutfitLayer';
import {
  HAIR_STYLES,
  isUnlocked,
  sanitize,
  toggleItem,
  type AvatarDraft,
  type OutfitItem,
} from '../logic/editor';

export type CreateAvatarScreenProps = {
  initial: AvatarDraft;
  catalog: readonly OutfitItem[];
  unlockedItemIds: readonly string[];
  onSave: (avatar: AvatarDraft) => Promise<void>;
  onDone: () => void;
};

const PREVIEW = 160;

// S05 Criar avatar. Quem chama liga onSave ao PUT /me/avatar; o servidor ainda confere a roupa.
export function CreateAvatarScreen({
  initial,
  catalog,
  unlockedItemIds,
  onSave,
  onDone,
}: CreateAvatarScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const [draft, setDraft] = useState(() => sanitize(initial, unlockedItemIds));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const equipped = useMemo(
    () => catalog.filter((i) => draft.equippedItemIds.includes(i.id)),
    [catalog, draft.equippedItemIds],
  );
  const sorted = useMemo(() => [...catalog].sort((a, b) => a.level - b.level), [catalog]);

  const set = (patch: Partial<AvatarDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const save = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onSave(draft);
      setSaving(false);
      onDone();
    } catch {
      setSaving(false);
      setFailed(true);
    }
  };

  return (
    <Screen scroll>
      <Text variant="title">{avatarText.title}</Text>
      <View style={styles.preview}>
        <Avatar {...draft} size={PREVIEW} accessibilityLabel={avatarText.preview}>
          <OutfitLayer items={equipped} size={PREVIEW} />
        </Avatar>
      </View>

      <Text variant="subtitle">{avatarText.skinTitle}</Text>
      <View style={styles.row}>
        {theme.avatar.skin.map((color, i) => (
          <OptionSwatch
            key={color}
            color={color}
            selected={draft.skinTone === i}
            accessibilityLabel={avatarText.skin(i + 1)}
            onPress={() => set({ skinTone: i })}
          />
        ))}
      </View>

      <Text variant="subtitle">{avatarText.hairStyleTitle}</Text>
      <View style={styles.row}>
        {Array.from({ length: HAIR_STYLES }, (_, i) => (
          <OptionSwatch
            key={i}
            shape="square"
            color={theme.avatar.hair[draft.hairColor] ?? theme.color.text}
            selected={draft.hairStyle === i}
            accessibilityLabel={avatarText.hairStyle(i + 1)}
            onPress={() => set({ hairStyle: i })}
          />
        ))}
      </View>

      <Text variant="subtitle">{avatarText.hairColorTitle}</Text>
      <View style={styles.row}>
        {theme.avatar.hair.map((color, i) => (
          <OptionSwatch
            key={color}
            color={color}
            selected={draft.hairColor === i}
            accessibilityLabel={avatarText.hairColor(i + 1)}
            onPress={() => set({ hairColor: i })}
          />
        ))}
      </View>

      <Text variant="subtitle">{avatarText.outfitsTitle}</Text>
      <Text variant="caption" color="textSecondary">
        {avatarText.outfitsHint}
      </Text>
      <View style={styles.row}>
        {sorted.map((item) => {
          const locked = !isUnlocked(item, unlockedItemIds);
          return (
            <OutfitButton
              key={item.id}
              name={item.name}
              locked={locked}
              lockedText={avatarText.level(item.level)}
              selected={draft.equippedItemIds.includes(item.id)}
              accessibilityLabel={
                locked ? avatarText.lockedItem(item.name, item.level) : avatarText.item(item.name)
              }
              onPress={() => setDraft((d) => toggleItem(d, item, unlockedItemIds, catalog))}
            />
          );
        })}
      </View>

      {failed ? (
        <View accessible accessibilityRole="alert" accessibilityLabel={avatarText.saveError}>
          <Text color="danger">{avatarText.saveError}</Text>
        </View>
      ) : null}
      <Button
        label={avatarText.save}
        accessibilityLabel={avatarText.save}
        onPress={() => {
          void save();
        }}
        disabled={saving}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  preview: { alignItems: 'center', paddingVertical: t.space[8] },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[8] },
}));
