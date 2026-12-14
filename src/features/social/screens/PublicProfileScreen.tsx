import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { socialText } from '@/content/pt-BR.extras';
import type { ColorToken } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme';
import { formatNumber, GameHeader, GameIcon, PixelCharacter, Screen, Text } from '@/ui';
import type { GameIconName } from '@/ui';

import { FollowButton } from '../components/FollowButton';
import { ACHIEVEMENTS, type AchievementCode, type FollowTab, type PublicProfile } from '../types';

export type PublicProfileScreenProps = {
  profile: PublicProfile;
  /** Posição no ranking da semana; null quando o aluno não está nele. */
  rankPosition: number | null;
  onToggleFollow: (follow: boolean) => void;
  onOpenFollows: (tab: FollowTab) => void;
  /** O próprio aluno não segue a si mesmo. */
  isSelf?: boolean;
  followFailed?: boolean;
  onBack?: () => void;
};

// S19 Perfil de outro aluno (PerfilAluno.dc.html): só personagem, nível, streak, conquistas e
// posição. Respostas, erros, e-mail e escola ficam privados.
export function PublicProfileScreen({
  profile,
  rankPosition,
  onToggleFollow,
  onOpenFollows,
  isSelf = false,
  followFailed = false,
  onBack,
}: PublicProfileScreenProps) {
  const styles = useStyles();
  const theme = useTheme();
  const points = formatNumber(profile.weekPoints);
  return (
    <Screen
      scroll
      density="game"
      header={
        <GameHeader
          title={socialText.profileTitle}
          back={onBack ? { accessibilityLabel: socialText.back, onPress: onBack } : undefined}
        />
      }
    >
      <View style={styles.hero}>
        <HeroShade />
        <View style={styles.stage}>
          <View style={styles.floorShadow} />
          <View style={styles.character}>
            <PixelCharacter
              look={profile.avatar}
              width={theme.size.profileStageWidth - 2 * theme.space[16]}
              accessibilityLabel={socialText.characterOf(profile.displayName)}
            />
          </View>
        </View>
        <Text variant="profileName" accessibilityRole="header" style={styles.center}>
          {profile.displayName}
        </Text>
        <Text variant="lead" color="textSecondary">
          {socialText.level(profile.level)}
        </Text>
        <View style={styles.counts}>
          <Count
            value={profile.followers}
            label={socialText.followersWord(profile.followers)}
            accessibilityLabel={socialText.followersCount(profile.followers)}
            onPress={() => onOpenFollows('followers')}
          />
          <Count
            value={profile.followingCount}
            label={socialText.followingWord}
            accessibilityLabel={socialText.followingCount(profile.followingCount)}
            onPress={() => onOpenFollows('following')}
          />
        </View>
        {isSelf ? null : (
          <FollowButton
            size="profile"
            name={profile.displayName}
            following={profile.following}
            onToggle={onToggleFollow}
          />
        )}
        {followFailed ? (
          <Text accessibilityRole="alert" color="textSecondary">
            {socialText.followError}
          </Text>
        ) : null}
      </View>

      <View style={styles.stats}>
        <Stat
          value={socialText.streakDays(profile.streakCurrent)}
          label={socialText.streakLabel}
          color="streakText"
        />
        <Stat
          value={rankPosition === null ? socialText.noRank : socialText.rankPosition(rankPosition)}
          label={socialText.rankLabel}
          color="link"
          accessibilityLabel={
            rankPosition === null ? socialText.noRankA11y : socialText.rankA11y(rankPosition)
          }
        />
        <Stat
          value={points}
          label={socialText.weekPointsLabel}
          color="achievement"
          accessibilityLabel={socialText.weekPoints(points)}
        />
      </View>

      <View style={styles.card}>
        <Text variant="cardTitle" accessibilityRole="header">
          {socialText.achievementsTitle}
        </Text>
        <View style={styles.badges}>
          {ACHIEVEMENTS.map((code) => (
            <Achievement key={code} code={code} unlocked={profile.achievements.includes(code)} />
          ))}
        </View>
      </View>

      <View style={styles.privacy}>
        <GameIcon name="lock" size={theme.size.noteIcon} color="textSecondary" strokeWidth={2.1} />
        <Text variant="wardrobeNote" color="textSecondary" style={styles.privacyText}>
          {socialText.privacyNote}
        </Text>
      </View>
    </Screen>
  );
}

/** O degradê do cartão do aluno (linear-gradient(180deg, #e1f0ff, #fff) do protótipo). */
function HeroShade() {
  const theme = useTheme();
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} accessible={false}>
      <Defs>
        <LinearGradient id="public-profile-hero" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={theme.color.selected} />
          <Stop offset="1" stopColor={theme.color.surface} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#public-profile-hero)" />
    </Svg>
  );
}

function Count({
  value,
  label,
  accessibilityLabel,
  onPress,
}: {
  value: number;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={styles.count}
    >
      <Text variant="subtitle">{String(value)}</Text>
      <Text variant="fine" color="textSecondary">
        {label}
      </Text>
    </Pressable>
  );
}

function Stat({
  value,
  label,
  color,
  accessibilityLabel,
}: {
  value: string;
  label: string;
  color: ColorToken;
  accessibilityLabel?: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Text
        variant="lostNumber"
        color={color}
        accessibilityLabel={accessibilityLabel}
        style={styles.center}
      >
        {value}
      </Text>
      <Text variant="miniSemi" color="textSecondary" style={styles.center}>
        {label}
      </Text>
    </View>
  );
}

const BADGE: Record<AchievementCode, { icon: GameIconName; color: ColorToken }> = {
  FIRST_PERFECT_BLOCK: { icon: 'star', color: 'points' },
  STREAK_7: { icon: 'flag', color: 'streak' },
  QUESTIONS_100: { icon: 'doc', color: 'questionsBadge' },
};

function Achievement({ code, unlocked }: { code: AchievementCode; unlocked: boolean }) {
  const styles = useStyles();
  const theme = useTheme();
  const badge = BADGE[code];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={socialText.achievement(code, unlocked)}
      style={styles.achievement}
    >
      <View
        style={[
          styles.seal,
          {
            backgroundColor: unlocked ? theme.color[badge.color] : theme.color.achievementIdleBadge,
          },
        ]}
      >
        <GameIcon
          name={badge.icon}
          size={26}
          color={unlocked ? 'text' : 'achievementIdleIcon'}
          strokeWidth={2.1}
        />
      </View>
      <Text variant="miniSemi" style={styles.center}>
        {socialText.achievementName(code)}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  center: { textAlign: 'center' },
  // section.gm: degradê, raio 24, contorno e sombra dura do jogo
  hero: {
    alignItems: 'center',
    gap: t.space[8],
    paddingTop: t.size.profileHeaderTop,
    paddingBottom: t.space[16],
    paddingHorizontal: t.space[16],
    borderRadius: t.radius.sheet,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    overflow: 'hidden',
  },
  stage: { width: t.size.profileStageWidth, height: t.size.profileStageHeight },
  // a sombra no chão: o marinho do texto a 15 %
  floorShadow: {
    position: 'absolute',
    left: t.size.profileShadowInset,
    right: t.size.profileShadowInset,
    bottom: t.space[4] / 2,
    height: t.size.profileShadowHeight,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.text,
    opacity: 0.15,
  },
  character: { position: 'absolute', left: t.space[16], top: 0 },
  counts: { flexDirection: 'row', gap: t.size.profileCountsGap, marginTop: t.space[4] },
  count: { minHeight: t.touchTarget, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: t.space[8] },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: t.space[4],
    paddingVertical: t.space[12],
    paddingHorizontal: t.space[8],
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
  },
  card: {
    gap: t.size.listGap,
    paddingVertical: t.size.panelPaddingV,
    paddingHorizontal: t.space[16],
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
  },
  badges: { flexDirection: 'row', gap: t.size.listGap },
  achievement: { flex: 1, alignItems: 'center', gap: t.size.shortGap },
  seal: {
    width: t.size.gameIcon,
    height: t.size.gameIcon,
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacy: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[8] },
  privacyText: { flex: 1 },
}));
