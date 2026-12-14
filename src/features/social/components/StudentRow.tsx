import { Pressable, View } from 'react-native';

import { socialText } from '@/content/pt-BR.extras';
import { makeStyles } from '@/theme';
import { Avatar, Text } from '@/ui';

import type { StudentSummary } from '../types';
import { FollowButton } from './FollowButton';

type Props = {
  student: StudentSummary;
  /** A segunda linha: "Nível 12" ou "Nível 12 · segue você". */
  detail: string;
  onOpen: (id: string) => void;
  /** Sem isso, a linha fica sem o botão (o próprio aluno). */
  onToggleFollow?: (id: string, follow: boolean) => void;
  followBack?: boolean;
  last?: boolean;
};

// Linha de aluno (Pesquisar.dc.html): o toque no nome abre o perfil; a pílula ao lado segue ou
// deixa de seguir.
export function StudentRow({
  student,
  detail,
  onOpen,
  onToggleFollow,
  followBack = false,
  last = false,
}: Props) {
  const styles = useStyles();
  return (
    <View style={[styles.row, last ? null : styles.divider]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={socialText.openProfile(student)}
        onPress={() => onOpen(student.id)}
        style={styles.who}
      >
        <Avatar
          {...student.avatar}
          round
          fill
          size={48}
          accessibilityLabel={socialText.characterOf(student.displayName)}
        />
        <View style={styles.names}>
          <Text variant="itemTitle" numberOfLines={1}>
            {student.displayName}
          </Text>
          <Text variant="fine" color="textSecondary">
            {detail}
          </Text>
        </View>
      </Pressable>
      {onToggleFollow ? (
        <FollowButton
          name={student.displayName}
          following={student.following}
          followBack={followBack}
          onToggle={(follow) => onToggleFollow(student.id, follow)}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.size.studentRowPaddingV,
    paddingHorizontal: t.space[12],
  },
  divider: { borderBottomWidth: t.size.cardBorder, borderBottomColor: t.color.rowDivider },
  who: {
    flex: 1,
    minWidth: t.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    minHeight: t.touchTarget,
  },
  names: { flex: 1, minWidth: 0 },
}));
