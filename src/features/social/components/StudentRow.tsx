import { Pressable, View } from 'react-native';

import { socialText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Avatar } from '../../../ui/Avatar';
import { Text } from '../../../ui/Text';
import type { StudentSummary } from '../types';
import { FollowButton } from './FollowButton';

type Props = {
  student: StudentSummary;
  onOpen: (id: string) => void;
  onToggleFollow?: (id: string, follow: boolean) => void;
};

// Linha de aluno: o toque no nome abre o perfil; o botão ao lado segue ou deixa de seguir.
export function StudentRow({ student, onOpen, onToggleFollow }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={socialText.openProfile(student)}
        onPress={() => onOpen(student.id)}
        style={styles.who}
      >
        <Avatar
          {...student.avatar}
          size={48}
          accessibilityLabel={socialText.characterOf(student.displayName)}
        />
        <View style={styles.names}>
          <Text variant="bodyStrong">{student.displayName}</Text>
          <Text variant="caption" color="textSecondary">
            {socialText.level(student.level)}
          </Text>
        </View>
      </Pressable>
      {onToggleFollow ? (
        <FollowButton
          name={student.displayName}
          following={student.following}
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
    padding: t.space[12],
    backgroundColor: t.color.surface,
    borderRadius: t.radius.card,
    boxShadow: t.shadow.card,
  },
  who: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    minHeight: t.touchTarget,
  },
  names: { flex: 1 },
}));
