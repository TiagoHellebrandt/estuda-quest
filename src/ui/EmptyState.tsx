import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Button } from './Button';
import type { IconName } from './icons';
import { Text } from './Text';

export type EmptyStateProps = {
  icon: IconName;
  title: string;
  message?: string;
  action?: { label: string; accessibilityLabel: string; onPress: () => void };
};

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.box}>
      <Ionicons
        name={icon}
        size={48}
        color={theme.color.textSecondary}
        accessible={false}
        importantForAccessibility="no"
      />
      <Text variant="subtitle" style={styles.center}>
        {title}
      </Text>
      {message ? (
        <Text color="textSecondary" style={styles.center}>
          {message}
        </Text>
      ) : null}
      {action ? (
        <Button
          variant="secondary"
          label={action.label}
          accessibilityLabel={action.accessibilityLabel}
          onPress={action.onPress}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[12],
    padding: t.space[24],
  },
  center: { textAlign: 'center' },
}));
