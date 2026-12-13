import { Ionicons } from '@expo/vector-icons';
import { TextInput, View, type TextInputProps } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TextFieldProps = {
  label: string;
  // Sem accessibilityLabel, o rótulo visível nomeia o campo para o leitor de tela.
  accessibilityLabel?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  secure?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  keyboardType?: TextInputProps['keyboardType'];
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
};

// Campo de texto do design system: rótulo visível, borda acessível e erro com ícone e texto,
// anunciado ao leitor de tela e ligado ao campo pela dica.
export function TextField({
  label,
  accessibilityLabel,
  error,
  secure = false,
  autoCapitalize = 'none',
  ...input
}: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <Text variant="bodyStrong">{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={error}
        secureTextEntry={secure}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        placeholderTextColor={theme.color.textSecondary}
        maxFontSizeMultiplier={2}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons
            testID="field-error-icon"
            name="alert-circle"
            size={16}
            color={theme.color.danger}
            accessible={false}
          />
          <Text
            variant="caption"
            color="danger"
            accessibilityLiveRegion="polite"
            style={styles.errorText}
          >
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[8] },
  input: {
    ...t.typography.body,
    minHeight: t.touchTarget,
    borderRadius: t.radius.button,
    borderWidth: t.size.cardBorder,
    borderColor: t.color.border,
    backgroundColor: t.color.surface,
    color: t.color.text,
    paddingHorizontal: t.space[16],
  },
  inputError: { borderColor: t.color.danger },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
  errorText: { flex: 1 },
}));
