import { Children, type ReactNode } from 'react';
import { View } from 'react-native';

import { makeStyles } from '@/theme';
import { Card, Text } from '@/ui';

// Um cartão das Configurações: o título pequeno e as linhas separadas por um fio.
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  const rows = Children.toArray(children);
  return (
    <Card variant="panel" style={styles.card} testID="settings-section" accessibilityLabel={title}>
      <Text
        variant="fineBlack"
        color="textSecondary"
        accessibilityRole="header"
        style={styles.title}
      >
        {title}
      </Text>
      {rows.map((row, i) => (
        <View key={i} style={i < rows.length - 1 && styles.divided}>
          {row}
        </View>
      ))}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { paddingVertical: t.space[4] },
  title: { marginTop: t.space[12], marginBottom: t.size.tabCenterGap },
  divided: { borderBottomWidth: t.size.cardBorder, borderBottomColor: t.color.rowDivider },
}));
