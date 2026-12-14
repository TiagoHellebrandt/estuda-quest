import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { GameIcon } from './GameIcon';
import { Text } from './Text';

export type TextFieldProps = {
  label: string;
  // Sem accessibilityLabel, o rótulo visível nomeia o campo para o leitor de tela.
  accessibilityLabel?: string;
  value: string;
  onChangeText: (text: string) => void;
  /** Nota fixa embaixo do campo (ex.: quem vê o apelido). */
  hint?: string;
  error?: string;
  secure?: boolean;
  /** Com `secure`, o olho dentro do campo mostra e esconde a senha; os textos são os labels dele. */
  reveal?: { show: string; hide: string };
  placeholder?: string;
  /** Botão dentro do campo, à direita (o olho da senha). */
  trailing?: ReactNode;
  /**
   * 'form': o campo dos protótipos de conta (Entrar.dc.html): 52 de altura, contorno de 2, rótulo
   * de 14 e o anel azul claro com o campo em foco. 'search': o mesmo campo com a lupa dentro e o
   * rótulo só para o leitor de tela (Pesquisar.dc.html).
   */
  variant?: 'app' | 'form' | 'search';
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
  hint,
  error,
  secure = false,
  reveal,
  autoCapitalize = 'none',
  trailing,
  variant = 'app',
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const styles = useStyles();
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const search = variant === 'search';
  const form = variant === 'form' || search;
  const eye =
    secure && reveal ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={shown ? reveal.hide : reveal.show}
        onPress={() => setShown((v) => !v)}
        style={styles.eye}
      >
        <GameIcon
          name={shown ? 'eyeOff' : 'eye'}
          size={22}
          color="textSecondary"
          strokeWidth={2.1}
        />
      </Pressable>
    ) : null;
  const inside = trailing ?? eye;
  return (
    <View style={[styles.root, form && styles.formRoot]}>
      {search ? null : <Text variant={form ? 'label' : 'bodyStrong'}>{label}</Text>}
      <View style={styles.box}>
        {search ? (
          <View style={styles.leading} pointerEvents="none">
            <GameIcon name="search" size={22} color="textSecondary" strokeWidth={2.1} />
          </View>
        ) : null}
        <TextInput
          {...input}
          onFocus={() => {
            setFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={error ?? hint}
          secureTextEntry={secure && !shown}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          placeholderTextColor={theme.color.textSecondary}
          maxFontSizeMultiplier={2}
          style={[
            styles.input,
            form && styles.formInput,
            form && focused && styles.formFocus,
            search && styles.searchInput,
            inside ? styles.withTrailing : null,
            error ? styles.inputError : null,
          ]}
        />
        {inside ? <View style={styles.trailing}>{inside}</View> : null}
      </View>
      {hint ? (
        <Text variant="fieldNote" color="textSecondary">
          {hint}
        </Text>
      ) : null}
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
            variant={form ? 'fineSemi' : 'caption'}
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
  formRoot: { gap: t.space[4] + t.space[4] / 2 },
  box: { justifyContent: 'center' },
  // contorno acessível (3,69) no lugar do #dcdcdc do protótipo (1,37), pela regra de contraste
  formInput: {
    minHeight: t.size.loginField,
    borderWidth: t.size.alternativeBorder,
    paddingHorizontal: t.space[12] + t.size.alternativeBorder,
  },
  formFocus: {
    borderColor: t.color.primary,
    boxShadow: `0px 0px 0px 3px ${t.color.selected}`,
  },
  withTrailing: { paddingRight: t.size.loginFieldEye },
  searchInput: { paddingLeft: t.size.searchIndent },
  leading: {
    position: 'absolute',
    left: t.size.searchIconInset,
    top: t.size.searchIconInset,
    zIndex: 1,
  },
  trailing: { position: 'absolute', right: t.space[4] },
  eye: {
    width: t.touchTarget,
    height: t.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
  errorText: { flex: 1 },
}));
