import type { ReactNode } from 'react';
import { View } from 'react-native';

import { makeStyles } from '@/theme';

// O cartão branco que junta as linhas de aluno (ul.card de Pesquisar.dc.html e Seguindo.dc.html).
export function StudentList({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <View accessibilityRole="list" style={styles.card}>
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
    overflow: 'hidden',
  },
}));
