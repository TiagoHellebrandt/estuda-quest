import { useState } from 'react';
import { View } from 'react-native';

import { accountText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Avatar } from '../../../ui/Avatar';
import { Button } from '../../../ui/Button';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';
import { TextField } from '../../../ui/TextField';
import { hasErrors, validateSignUp, type SignUpValues } from '../logic/accountForms';
import { errorText } from '../logic/errorText';

export type SignUpScreenProps = {
  onSubmit: (account: { displayName: string; email: string; password: string }) => void;
  onGoToLogin: () => void;
};

const EMPTY: SignUpValues = { displayName: '', email: '', password: '', confirm: '' };
const LOOK = { skinTone: 1, hairStyle: 0, hairColor: 1 };

// S03 Criar conta: só a tela, sem back-end (o contrato não tem rota de cadastro).
export function SignUpScreen({ onSubmit, onGoToLogin }: SignUpScreenProps) {
  const styles = useStyles();
  const [values, setValues] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [secretFocus, setSecretFocus] = useState(false);
  const errors = tried ? validateSignUp(values) : {};

  const field = (key: keyof SignUpValues) => ({
    value: values[key],
    onChangeText: (text: string) => setValues((v) => ({ ...v, [key]: text })),
    error: errorText(key, errors[key]),
  });
  const secret = {
    secure: true,
    onFocus: () => setSecretFocus(true),
    onBlur: () => setSecretFocus(false),
  };

  const submit = () => {
    setTried(true);
    if (hasErrors(validateSignUp(values))) return;
    onSubmit({
      displayName: values.displayName.trim(),
      email: values.email.trim(),
      password: values.password,
    });
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Avatar
          {...LOOK}
          size={96}
          coverEyes={secretFocus}
          accessibilityLabel={accountText.character}
        />
      </View>
      <Text variant="title">{accountText.signUpTitle}</Text>
      <Text color="textSecondary">{accountText.signUpLead}</Text>
      <TextField
        label={accountText.displayName}
        autoComplete="nickname"
        {...field('displayName')}
      />
      <TextField
        label={accountText.email}
        autoComplete="email"
        keyboardType="email-address"
        autoCapitalize="none"
        {...field('email')}
      />
      <TextField
        label={accountText.password}
        autoComplete="new-password"
        {...secret}
        {...field('password')}
      />
      <TextField
        label={accountText.confirm}
        autoComplete="new-password"
        {...secret}
        {...field('confirm')}
      />
      <Button label={accountText.signUp} accessibilityLabel={accountText.signUp} onPress={submit} />
      <Button
        variant="ghost"
        label={accountText.haveAccount}
        accessibilityLabel={accountText.haveAccount}
        onPress={onGoToLogin}
      />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  hero: { alignItems: 'center', paddingTop: t.space[16] },
}));
