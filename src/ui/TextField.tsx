import { Ionicons } from '@expo/vector-icons';
import { TextInput, View, type TextInputProps } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  secure?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
} & Pick<
  TextInputProps,
  | 'autoComplete'
  | 'keyboardType'
  | 'autoCapitalize'
  | 'textContentType'
  | 'returnKeyType'
  | 'onSubmitEditing'
>;

// Campo de texto com rótulo visível. O erro aparece com ícone e texto, e o leitor de tela
// ouve a mensagem como dica do campo.
export function TextField({ label, error, secure = false, ...input }: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.box}>
      <Text variant="bodyStrong">{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        accessibilityHint={error}
        secureTextEntry={secure}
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
          <Text variant="caption" color="danger" style={styles.errorText}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  box: { gap: t.space[4] },
  input: {
    ...t.typography.body,
    color: t.color.text,
    minHeight: t.touchTarget,
    paddingHorizontal: t.space[12],
    borderWidth: t.size.cardBorder,
    borderColor: t.color.border,
    borderRadius: t.radius.button,
    backgroundColor: t.color.surface,
  },
  inputError: { borderColor: t.color.danger, borderWidth: 2 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
  errorText: { flex: 1 },
}));
