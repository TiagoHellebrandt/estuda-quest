import { View } from 'react-native';

import { socialText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { formatNumber } from '../../../ui/AnimatedNumber';
import { Avatar } from '../../../ui/Avatar';
import { Badge } from '../../../ui/Badge';
import { Button } from '../../../ui/Button';
import { GameHeader } from '../../../ui/GameHeader';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';
import { FollowButton } from '../components/FollowButton';
import { ACHIEVEMENTS, type FollowTab, type PublicProfile } from '../types';

export type PublicProfileScreenProps = {
  profile: PublicProfile;
  onToggleFollow: (follow: boolean) => void;
  onOpenFollows: (tab: FollowTab) => void;
  /** O próprio aluno não segue a si mesmo. */
  isSelf?: boolean;
  followFailed?: boolean;
  onBack?: () => void;
};

// S19 Perfil de outro aluno: só apelido, personagem, nível, pontos da semana e selos.
export function PublicProfileScreen({
  profile,
  onToggleFollow,
  onOpenFollows,
  isSelf = false,
  followFailed = false,
  onBack,
}: PublicProfileScreenProps) {
  const styles = useStyles();
  const points = formatNumber(profile.weekPoints);
  return (
    <Screen
      scroll
      header={
        <GameHeader
          title={socialText.profileTitle}
          back={onBack ? { accessibilityLabel: socialText.back, onPress: onBack } : undefined}
        />
      }
    >
      <View style={styles.hero}>
        <Avatar
          {...profile.avatar}
          size={120}
          accessibilityLabel={socialText.characterOf(profile.displayName)}
        />
        <Text variant="title">{profile.displayName}</Text>
        <View style={styles.badges}>
          <Badge tone="ranking" label={socialText.level(profile.level)} />
          <Badge
            tone="points"
            icon="star"
            label={points}
            accessibilityLabel={socialText.weekPoints(points)}
          />
        </View>
        {isSelf ? null : (
          <FollowButton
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
      <View style={styles.counters}>
        <Button
          variant="ghost"
          label={socialText.followersCount(profile.followers)}
          accessibilityLabel={socialText.followersCount(profile.followers)}
          onPress={() => onOpenFollows('followers')}
        />
        <Button
          variant="ghost"
          label={socialText.followingCount(profile.followingCount)}
          accessibilityLabel={socialText.followingCount(profile.followingCount)}
          onPress={() => onOpenFollows('following')}
        />
      </View>
      <Text variant="subtitle">{socialText.achievementsTitle}</Text>
      <View style={styles.badges}>
        {ACHIEVEMENTS.map((code) => {
          const unlocked = profile.achievements.includes(code);
          return (
            <Badge
              key={code}
              tone="achievement"
              icon="trophy"
              locked={!unlocked}
              label={socialText.achievementName(code)}
              accessibilityLabel={socialText.achievement(code, unlocked)}
            />
          );
        })}
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  hero: { alignItems: 'center', gap: t.space[12], paddingTop: t.space[16] },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[12] },
  counters: { flexDirection: 'row', justifyContent: 'center', gap: t.space[8] },
}));
