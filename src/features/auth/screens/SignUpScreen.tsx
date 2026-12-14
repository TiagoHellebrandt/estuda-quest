import { useState } from 'react';
import { View } from 'react-native';

import { accountText } from '@/content/pt-BR.extras';
import { makeStyles } from '@/theme';
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  GameHeader,
  GameIcon,
  Screen,
  Sheet,
  Text,
  TextField,
  TextLink,
} from '@/ui';

import {
  hasErrors,
  passwordRules,
  validateCreateAccount,
  type CreateAccountValues,
} from '../logic/accountForms';
import { signUpErrorText } from '../logic/errorText';

export type SignUpScreenProps = {
  onSubmit: (account: { displayName: string; email: string; password: string }) => void;
  onGoToLogin: () => void;
  onBack: () => void;
};

type TextKey = 'name' | 'nickname' | 'email' | 'password';

const EMPTY: CreateAccountValues = {
  name: '',
  nickname: '',
  email: '',
  password: '',
  acceptedTerms: false,
};
const LOOK = { skinTone: 1, hairStyle: 0, hairColor: 1 };

/** S03 Criar conta, como o protótipo CriarConta: só a tela, o contrato não tem rota de cadastro. */
export function SignUpScreen({ onSubmit, onGoToLogin, onBack }: SignUpScreenProps) {
  const styles = useStyles();
  const [values, setValues] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [secretFocus, setSecretFocus] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const errors = tried ? validateCreateAccount(values) : {};
  const rules = passwordRules(values.password);
  const t = accountText;

  const field = (key: TextKey) => ({
    value: values[key],
    onChangeText: (text: string) => setValues((v) => ({ ...v, [key]: text })),
    error: signUpErrorText(key, errors[key]),
  });

  const submit = () => {
    setTried(true);
    if (hasErrors(validateCreateAccount(values))) return;
    onSubmit({
      displayName: values.nickname.trim(),
      email: values.email.trim(),
      password: values.password,
    });
  };

  const header = (
    <GameHeader
      title={t.signUpTitle}
      back={{ accessibilityLabel: t.back, onPress: onBack }}
      trailing={
        <View style={styles.character}>
          <Avatar {...LOOK} size={48} coverEyes={secretFocus} accessibilityLabel={t.character} />
        </View>
      }
    />
  );

  return (
    <Screen scroll header={header} contentStyle={styles.content}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t.steps}
        accessibilityValue={{ min: 1, max: 2, now: 1 }}
        style={styles.steps}
      >
        <View style={[styles.step, styles.stepOn]} />
        <View style={[styles.step, styles.stepOff]} />
      </View>
      <Text variant="fieldNoteBold" color="textSecondary">
        {t.stepNote}
      </Text>
      <Card variant="form" style={styles.card}>
        <TextField
          variant="form"
          label={t.name}
          placeholder={t.namePlaceholder}
          autoComplete="given-name"
          autoCapitalize="words"
          {...field('name')}
        />
        <TextField
          variant="form"
          label={t.nickname}
          placeholder={t.nicknamePlaceholder}
          hint={t.nicknameHint}
          autoComplete="username"
          {...field('nickname')}
        />
        <TextField
          variant="form"
          label={t.email}
          placeholder={t.emailPlaceholder}
          autoComplete="email"
          keyboardType="email-address"
          {...field('email')}
        />
        <View>
          <TextField
            variant="form"
            label={t.password}
            placeholder={t.passwordPlaceholder}
            autoComplete="new-password"
            secure
            reveal={{ show: t.showPassword, hide: t.hidePassword }}
            onFocus={() => setSecretFocus(true)}
            onBlur={() => setSecretFocus(false)}
            {...field('password')}
          />
          <View accessibilityRole="list" accessibilityLabel={t.rules} style={styles.rules}>
            <Rule label={t.ruleLength} done={rules.length} />
            <Rule label={t.ruleNumber} done={rules.number} />
          </View>
        </View>
      </Card>
      <View style={styles.terms}>
        <Checkbox
          checked={values.acceptedTerms}
          onToggle={() => setValues((v) => ({ ...v, acceptedTerms: !v.acceptedTerms }))}
          accessibilityLabel={t.termsCheckbox}
          accessibilityHint={signUpErrorText('terms', errors.terms)}
        />
        <View style={styles.termsText}>
          <Text variant="caption">{t.termsBefore}</Text>
          <TextLink
            label={t.termsLink}
            variant="captionStrong"
            onPress={() => setTermsOpen(true)}
          />
          <Text variant="caption">{t.termsAfter}</Text>
        </View>
      </View>
      {errors.terms ? (
        <Text variant="fieldNoteStrong" color="danger" accessibilityLiveRegion="polite">
          {signUpErrorText('terms', errors.terms)}
        </Text>
      ) : null}
      <Button label={t.signUp} accessibilityLabel={t.signUp} onPress={submit} />
      <View style={styles.login}>
        <Text variant="lead" color="textSecondary">
          {`${t.haveAccount} `}
        </Text>
        <TextLink label={t.login} accessibilityLabel={t.loginA11y} onPress={onGoToLogin} />
      </View>
      <Sheet
        visible={termsOpen}
        title={t.termsTitle}
        closeLabel={`${t.close} ${t.termsTitle.toLowerCase()}`}
        onClose={() => setTermsOpen(false)}
      >
        <Text variant="caption" color="textSecondary">
          {t.termsBody}
        </Text>
        <Button label={t.close} accessibilityLabel={t.close} onPress={() => setTermsOpen(false)} />
      </Sheet>
    </Screen>
  );
}

/** Uma regra da senha: o círculo fica verde e o texto diz "feito" quando ela é cumprida. */
function Rule({ label, done }: { label: string; done: boolean }) {
  const styles = useStyles();
  return (
    <View accessible accessibilityLabel={accountText.ruleState(label, done)} style={styles.rule}>
      <View style={[styles.ruleIcon, done ? styles.ruleDone : styles.rulePending]}>
        <GameIcon name="check" size={13} color="onCelebration" strokeWidth={3} />
      </View>
      <Text variant="fieldNoteStrong" color={done ? 'success' : 'textSecondary'}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  content: {
    paddingHorizontal: t.space[16],
    paddingTop: t.space[4],
    gap: t.size.formGap,
  },
  // o personagem do protótipo tem 48 × 60, preso embaixo do cabeçalho
  character: { alignSelf: 'flex-end' },
  steps: { flexDirection: 'row', gap: t.size.shortGap },
  step: { flex: 1, height: t.size.stepHeight, borderRadius: t.radius.pill },
  stepOn: { backgroundColor: t.color.primary },
  stepOff: { backgroundColor: t.color.divider },
  card: { gap: t.size.formGap },
  rules: { marginTop: t.size.rulesTop, gap: t.size.shortGap },
  rule: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  ruleIcon: {
    width: t.size.ruleIcon,
    height: t.size.ruleIcon,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleDone: { backgroundColor: t.color.success },
  // o protótipo usa #B8C2CC (1,8 no branco); o ícone de interface precisa de 3 (CLAUDE.md)
  rulePending: { backgroundColor: t.color.border },
  terms: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[12],
    minHeight: t.touchTarget,
  },
  termsText: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline' },
  login: { flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline' },
}));
