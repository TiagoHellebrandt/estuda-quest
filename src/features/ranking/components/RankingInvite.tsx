import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { Avatar as AvatarData } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { Avatar, Button, Card, Text } from '@/ui';

export type RankingInviteProps = {
  /** O meu personagem, do GET /me; enquanto carrega, a caixa fica guardada. */
  look: AvatarData | undefined;
  onOpenFirstChest: () => void;
};

/** RankingNovo: ainda sem pontos na semana, o personagem convida a abrir o primeiro baú. */
export function RankingInvite({ look, onOpenFirstChest }: RankingInviteProps) {
  const styles = useStyles();
  const t = useTheme();
  return (
    <Card variant="panel">
      <View style={styles.column}>
        {look ? (
          <Avatar
            {...look}
            size={t.size.inviteCharacter}
            accessibilityLabel={texts.ranking.myCharacterA11y}
          />
        ) : (
          <View style={styles.placeholder} />
        )}
        <Text variant="inviteTitle" accessibilityRole="header" style={styles.title}>
          {texts.ranking.inviteTitle}
        </Text>
        <Text variant="invite" color="textSecondary" style={styles.center}>
          {texts.ranking.inviteText}
        </Text>
        <View style={styles.button}>
          <Button
            variant="primaryShadow"
            tall
            label={texts.ranking.inviteButton}
            accessibilityLabel={texts.ranking.inviteButton}
            onPress={onOpenFirstChest}
          />
        </View>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  // padding 8 8 4 e gap 10 do protótipo
  column: {
    alignItems: 'center',
    gap: t.size.listGap,
    paddingTop: t.space[8],
    paddingHorizontal: t.space[8],
    paddingBottom: t.space[4],
  },
  placeholder: { width: t.size.inviteCharacter, height: t.size.inviteCharacter },
  title: { textAlign: 'center', marginTop: t.space[4] },
  center: { textAlign: 'center' },
  button: { alignSelf: 'stretch', marginTop: t.space[4] },
}));
