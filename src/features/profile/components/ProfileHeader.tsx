import { Pressable, View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { Avatar } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import { formatNumber, GameIcon, PixelCharacter, Text } from '@/ui';

export type ProfileHeaderProps = {
  /** Sem dado ainda (carregando), a faixa azul aparece só com a engrenagem. */
  student?: {
    name: string;
    avatar: Avatar;
    level: number;
    current: number;
    needed: number;
    weekPoints: number;
  };
  followers?: number;
  following?: number;
  onSettings: () => void;
  onFollowers: () => void;
  onFollowing: () => void;
};

/**
 * O topo azul do perfil (PerfilNovo.dc.html e Perfil.dc.html): o personagem num quadro, o nome,
 * o nível com os pontos da semana, a barra de XP e os seguidores. A engrenagem é a do Perfil.
 */
export function ProfileHeader({
  student,
  followers,
  following,
  onSettings,
  onFollowers,
  onFollowing,
}: ProfileHeaderProps) {
  const styles = useStyles();
  const theme = useTheme();
  const t = texts.profile;
  return (
    <View style={styles.band}>
      {student ? (
        <>
          <View style={styles.frame}>
            <PixelCharacter
              look={student.avatar}
              width={theme.size.profileCharacter}
              accessibilityLabel={t.characterA11y}
            />
          </View>
          <View style={styles.info}>
            <Text variant="title">{student.name}</Text>
            {/* aninhado, para quebrar palavra a palavra como no protótipo */}
            <Text variant="profileLevel">
              {t.level(student.level)}{' '}
              <Text variant="profileWeek">
                {t.weekPoints(student.weekPoints, formatNumber(student.weekPoints))}
              </Text>
            </Text>
            <View style={styles.xpRow}>
              <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel={t.xpA11y(student.level + 1, student.current, student.needed)}
                accessibilityValue={{ min: 0, max: student.needed, now: student.current }}
                style={styles.xpTrack}
              >
                <View
                  style={[
                    styles.xpFill,
                    { width: `${Math.round((student.current / student.needed) * 100)}%` },
                  ]}
                />
              </View>
              <Text variant="profileXp">{t.xp(student.current, student.needed)}</Text>
            </View>
            {followers !== undefined && following !== undefined ? (
              <View style={styles.line}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.followersA11y(followers)}
                  onPress={onFollowers}
                  style={styles.follow}
                >
                  <Text variant="noteBold">{followers}</Text>
                  <Text variant="note">{t.followers(followers)}</Text>
                </Pressable>
                <Text variant="note">{t.followSeparator}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.followingA11y(following)}
                  onPress={onFollowing}
                  style={styles.follow}
                >
                  <Text variant="noteBold">{following}</Text>
                  <Text variant="note">{t.following}</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.settingsA11y}
        onPress={onSettings}
        style={styles.settings}
      >
        <GameIcon name="settings" size={22} strokeWidth={2.1} />
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  band: {
    backgroundColor: t.color.header,
    paddingTop: t.size.profileHeaderTop,
    paddingBottom: t.space[16],
    paddingLeft: t.space[16],
    // como em Perfil.dc.html: 64 à direita, para a engrenagem (48 dp; 44 no protótipo) no canto
    paddingRight: t.space[16] + t.touchTarget,
    minHeight: t.size.profileFrameHeight + t.size.profileHeaderTop + t.space[16],
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.size.profileGap,
  },
  // .gm soma o contorno por fora do quadro de 96 × 112
  frame: {
    width: t.size.profileFrameWidth + 2 * t.size.gameBorder,
    height: t.size.profileFrameHeight + 2 * t.size.gameBorder,
    borderRadius: t.radius.gameCard,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    backgroundColor: t.color.selected,
    alignItems: 'center',
    // o personagem (80 × 110) desce 6 além do fundo do quadro, como no protótipo
    paddingTop: t.space[8],
    overflow: 'hidden',
  },
  info: { flex: 1, minWidth: 0 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[8],
    marginTop: t.space[4],
    marginBottom: t.space[4],
  },
  xpTrack: {
    flex: 1,
    height: t.size.xpBar,
    borderRadius: t.radius.pill,
    borderWidth: t.size.xpBorder,
    borderColor: t.color.text,
    backgroundColor: t.color.xpTrack,
    overflow: 'hidden',
  },
  xpFill: { height: '100%', backgroundColor: t.color.xp },
  follow: { minHeight: t.touchTarget, flexDirection: 'row', alignItems: 'center' },
  settings: {
    position: 'absolute',
    right: t.size.headerMargin,
    top: t.size.headerMargin,
    width: t.touchTarget,
    height: t.touchTarget,
    borderRadius: t.radius.button,
    backgroundColor: t.color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
