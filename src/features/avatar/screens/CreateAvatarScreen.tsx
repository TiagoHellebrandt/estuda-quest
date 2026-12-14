import { useMemo, useState, type ReactNode } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { avatarText } from '@/content/pt-BR.extras';
import { xpUntil } from '@/domain/level';
import { makeStyles, useTheme } from '@/theme';
import { Button, IconButton, PixelCharacter, SkyScene, Text, useBob } from '@/ui';

import { ChoiceChip } from '../components/ChoiceChip';
import { OptionSwatch } from '../components/OptionSwatch';
import { isUnlocked, sanitize, type AvatarDraft, type OutfitItem } from '../logic/editor';
import {
  ACCESSORIES,
  PROTOTYPE_CHOICES,
  SPECIAL_OUTFITS,
  badgeOf,
  chosenInGroup,
  nextLevelItem,
  pickInGroup,
  randomLook,
  withinPrototype,
  type Bottom,
} from '../logic/look';

export type CreateAvatarScreenProps = {
  initial: AvatarDraft;
  catalog: readonly OutfitItem[];
  unlockedItemIds: readonly string[];
  /** Nível e XP do aluno: a roupa do nível seguinte diz quanto XP falta. */
  level: number;
  xp: number;
  onSave: (avatar: AvatarDraft) => Promise<void>;
  /** Depois de salvar, ou no Fechar (segue para a trilha com o personagem como está). */
  onDone: () => void;
  /** O sorteio do Sortear visual; nos testes, fixo. */
  random?: () => number;
};

const BOTTOMS: readonly Bottom[] = ['calca', 'saia'];
const choices = (count: number) => Array.from({ length: count }, (_, i) => i);

/**
 * S05 Criar avatar (Avatar.dc.html): o céu com Fechar, Seu personagem e Sortear visual, o
 * personagem grande e o pequeno andando, o selo do visual; a folha branca com Pele, Cabelo, Cor do
 * cabelo, Cor da roupa, Parte de baixo, Roupa especial e Acessório; Começar a trilha no rodapé.
 * Quem chama liga onSave ao PUT /me/avatar; o servidor ainda confere a roupa. Cor da roupa e parte
 * de baixo mudam só a prévia: o contrato Avatar não as guarda.
 */
export function CreateAvatarScreen({
  initial,
  catalog,
  unlockedItemIds,
  level,
  xp,
  onSave,
  onDone,
  random = Math.random,
}: CreateAvatarScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { size, avatarEditor, character } = theme;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const bob = useBob();
  const [draft, setDraft] = useState(() => withinPrototype(sanitize(initial, unlockedItemIds)));
  const [shirtColor, setShirtColor] = useState(0);
  const [bottom, setBottom] = useState<Bottom>('calca');
  const [lockMessage, setLockMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const items = useMemo(() => new Map(catalog.map((item) => [item.id, item])), [catalog]);
  const look = { ...draft, shirtColor, bottom };

  const set = (patch: Partial<AvatarDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setLockMessage('');
  };

  const randomize = () => {
    const { shirtColor: shirt, bottom: lower, ...rest } = randomLook(random);
    set(rest);
    setShirtColor(shirt);
    setBottom(lower);
  };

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

  // Roupa especial e Acessório: Nenhuma/Nenhum e as roupas do catálogo, na ordem do protótipo.
  const outfitChips = (group: readonly string[], none: string) => {
    const chosen = chosenInGroup(draft, group);
    return [
      <ChoiceChip
        key="none"
        label={none}
        selected={chosen === null}
        onPress={() => set(pickInGroup(draft, group, null, unlockedItemIds))}
      />,
      ...group.flatMap((id) => {
        const item = items.get(id);
        if (!item) return [];
        const name = avatarText.shortNames[id] ?? item.name;
        const locked = !isUnlocked(item, unlockedItemIds);
        const arrives = () => {
          const text = avatarText.arrives[id]?.(item.level) ?? '';
          return nextLevelItem(item.level, level)
            ? `${text} ${avatarText.missingXp(xpUntil(xp, item.level))}`
            : text;
        };
        return [
          <ChoiceChip
            key={id}
            label={locked ? avatarText.lockedChip(name, item.level) : name}
            accessibilityLabel={locked ? avatarText.lockedItem(item.name, item.level) : name}
            locked={locked}
            selected={chosen === id}
            onPress={() =>
              locked
                ? setLockMessage(arrives())
                : set(pickInGroup(draft, group, id, unlockedItemIds))
            }
          />,
        ];
      }),
    ];
  };

  const cloud2X = width - size.avatarCloud2Right - size.avatarCloud2Width;

  return (
    <View style={styles.root}>
      <View style={[styles.top, { height: insets.top + size.avatarSky }]}>
        <SkyScene
          testID="avatar"
          color={avatarEditor.sky}
          height={insets.top + size.avatarSky}
          grass={size.avatarGrass}
          grassEdge={size.avatarGrassEdge}
          grassColor={avatarEditor.grass}
          grassEdgeColor={avatarEditor.grassEdge}
          clouds={[
            {
              x: size.avatarCloud1X,
              y: insets.top + size.avatarCloud1Y,
              pixel: size.avatarCloud1Pixel,
            },
            { x: cloud2X, y: insets.top + size.avatarCloud2Y, pixel: size.avatarCloud2Pixel },
          ]}
        >
          <View testID="avatar-walker" style={styles.walker}>
            <PixelCharacter look={look} facing="right" walking width={size.avatarWalker} />
          </View>
        </SkyScene>
        <View style={styles.stage} pointerEvents="none">
          <Animated.View style={bob}>
            <PixelCharacter
              look={look}
              width={size.avatarCharacter}
              accessibilityLabel={avatarText.preview}
            />
          </Animated.View>
        </View>
        <View style={styles.badge}>
          <Text variant="badge">
            {avatarText.badges[badgeOf(draft)] ?? avatarText.badges.basic}
          </Text>
        </View>
        <View style={[styles.header, { top: insets.top }]}>
          <IconButton
            variant="surface"
            gameIcon="cross"
            accessibilityLabel={avatarText.close}
            onPress={onDone}
          />
          <Text variant="itemTitle" accessibilityRole="header">
            {avatarText.title}
          </Text>
          <IconButton
            variant="surface"
            gameIcon="dice"
            accessibilityLabel={avatarText.randomize}
            onPress={randomize}
          />
        </View>
      </View>

      <View style={[styles.body, { marginTop: insets.top + size.avatarSheetTop }]}>
        <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetContent}>
          <Section title={avatarText.skinTitle}>
            <View style={styles.swatches}>
              {choices(PROTOTYPE_CHOICES).map((i) => (
                <OptionSwatch
                  key={i}
                  color={character.skin[i]!}
                  selected={draft.skinTone === i}
                  accessibilityLabel={avatarText.skins[i]!}
                  onPress={() => set({ skinTone: i })}
                />
              ))}
            </View>
          </Section>
          <Section title={avatarText.hairStyleTitle}>
            <View style={styles.chips}>
              {avatarText.hairStyles.map((name, i) => (
                <ChoiceChip
                  key={name}
                  label={name}
                  selected={draft.hairStyle === i}
                  onPress={() => set({ hairStyle: i })}
                />
              ))}
            </View>
          </Section>
          <Section title={avatarText.hairColorTitle}>
            <View style={styles.swatches}>
              {choices(PROTOTYPE_CHOICES).map((i) => (
                <OptionSwatch
                  key={i}
                  color={character.hair[i]!}
                  selected={draft.hairColor === i}
                  accessibilityLabel={avatarText.hairColors[i]!}
                  onPress={() => set({ hairColor: i })}
                />
              ))}
            </View>
          </Section>
          <Section title={avatarText.shirtTitle}>
            <View style={styles.swatches}>
              {choices(PROTOTYPE_CHOICES).map((i) => (
                <OptionSwatch
                  key={i}
                  color={character.shirt[i]!}
                  selected={shirtColor === i}
                  accessibilityLabel={avatarText.shirts[i]!}
                  onPress={() => {
                    setShirtColor(i);
                    setLockMessage('');
                  }}
                />
              ))}
            </View>
          </Section>
          <Section title={avatarText.bottomTitle}>
            <View style={styles.chips}>
              {BOTTOMS.map((id) => (
                <ChoiceChip
                  key={id}
                  label={avatarText.bottoms[id]}
                  selected={bottom === id}
                  onPress={() => {
                    setBottom(id);
                    setLockMessage('');
                  }}
                />
              ))}
            </View>
          </Section>
          <Section title={avatarText.specialTitle}>
            <View style={styles.chips}>{outfitChips(SPECIAL_OUTFITS, avatarText.noSpecial)}</View>
          </Section>
          <Section title={avatarText.accessoryTitle}>
            <View style={styles.chips}>{outfitChips(ACCESSORIES, avatarText.noAccessory)}</View>
          </Section>
          <Text variant="footnote" color="textSecondary">
            {avatarText.note}
          </Text>
          {lockMessage ? (
            <View style={styles.lockMessage} accessibilityLiveRegion="polite">
              <Text variant="wardrobeNote">{lockMessage}</Text>
            </View>
          ) : null}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: theme.space[16] + insets.bottom }]}>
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
        </View>
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <Text variant="fineBold" style={styles.label}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.color.background },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: t.size.headerHeight,
    paddingHorizontal: t.size.headerMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // camada cheia com o personagem centrado: no web, absolute sem left/right perde a altura
  stage: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: t.size.avatarFloor,
    alignItems: 'center',
  },
  walker: { position: 'absolute', right: t.size.avatarWalkerRight, bottom: t.size.avatarFloor },
  badge: {
    position: 'absolute',
    left: t.space[16],
    bottom: t.size.avatarBadgeBottom,
    backgroundColor: t.color.surface,
    borderRadius: t.radius.chip,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    paddingVertical: t.space[4],
    paddingHorizontal: t.size.avatarBadgePaddingH,
  },
  body: { flex: 1 },
  sheet: {
    flex: 1,
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.gameCard,
    borderTopRightRadius: t.radius.gameCard,
  },
  sheetContent: {
    paddingHorizontal: t.size.screenMargin,
    paddingTop: t.space[20],
    paddingBottom: t.space[16],
    gap: t.space[16],
  },
  section: { gap: t.space[8] },
  label: { color: t.avatarEditor.label },
  swatches: { flexDirection: 'row', gap: t.size.avatarSwatchGap },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[8] },
  lockMessage: {
    backgroundColor: t.avatarEditor.lockMessage,
    borderRadius: t.radius.chip,
    paddingVertical: t.size.avatarLockPaddingV,
    paddingHorizontal: t.space[12],
  },
  footer: {
    minHeight: t.size.avatarFooter,
    backgroundColor: t.color.surface,
    borderTopWidth: t.size.cardBorder,
    borderTopColor: t.avatarEditor.footerBorder,
    paddingTop: t.space[16],
    paddingHorizontal: t.size.screenMargin,
    gap: t.space[8],
  },
}));
