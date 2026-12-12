import { TextInput, View, type TextInputProps } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TextFieldProps = {
  label: string;
  accessibilityLabel: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  secure?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
};

// Campo de texto do design system: rótulo visível, borda acessível e erro em texto.
export function TextField({
  label,
  accessibilityLabel,
  value,
  onChangeText,
  error,
  secure = false,
  keyboardType,
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
}: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <Text variant="bodyStrong">{label}</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={error}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secure}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
        textContentType={textContentType}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        placeholderTextColor={theme.color.textSecondary}
        maxFontSizeMultiplier={2}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? (
        <Text variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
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
}));
