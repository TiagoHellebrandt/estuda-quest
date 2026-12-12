import { Switch, View } from 'react-native';

import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import { Text } from '../../../ui/Text';

type Props = {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  testID?: string;
};

// Linha com chave liga e desliga, de 48 dp, com o rótulo como nome da chave.
export function SettingSwitch({ label, hint, value, onChange, testID }: Props) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View testID={testID} style={styles.row}>
      <View style={styles.texts}>
        <Text variant="bodyStrong">{label}</Text>
        {hint ? (
          <Text variant="caption" color="textSecondary">
            {hint}
          </Text>
        ) : null}
      </View>
      <Switch
        accessibilityRole="switch"
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityState={{ checked: value }}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.color.primary, false: theme.color.inactive }}
        thumbColor={theme.color.surface}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    minHeight: t.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.space[8],
  },
  texts: { flex: 1 },
}));
