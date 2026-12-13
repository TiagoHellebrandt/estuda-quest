import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore } from 'zustand';

import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { texts } from '@/content/pt-BR';
import { Button, Screen, Text, TextField } from '@/ui';

import { useLogin } from '../hooks/useLogin';

type Props = NativeStackScreenProps<RootStackParams, 'Login'>;

/** S02 Entrar. */
export function LoginScreen({ navigation, route }: Props) {
  const { session } = useServices();
  const expired = useStore(session, (s) => s.signOutReason === 'expired');
  const login = useLogin();
  return (
    <Screen scroll>
      <Text variant="title">{texts.login.title}</Text>
      {expired ? <Text accessibilityLiveRegion="polite">{texts.login.expired}</Text> : null}
      {route.params?.signUpUnavailable ? (
        <Text accessibilityLiveRegion="polite">{texts.login.signUpUnavailable}</Text>
      ) : null}
      <TextField
        label={texts.login.email}
        accessibilityLabel={texts.login.emailA11y}
        value={login.email}
        onChangeText={login.setEmail}
        error={login.fieldErrors.email}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <TextField
        label={texts.login.password}
        accessibilityLabel={texts.login.passwordA11y}
        value={login.password}
        onChangeText={login.setPassword}
        error={login.fieldErrors.password}
        secure
        autoComplete="password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={login.submit}
      />
      {login.formError ? (
        <Text color="danger" accessibilityLiveRegion="polite">
          {login.formError}
        </Text>
      ) : null}
      <Button
        label={login.sending ? texts.login.sending : texts.login.submit}
        accessibilityLabel={texts.login.submitA11y}
        onPress={login.submit}
        disabled={login.sending}
      />
      <Button
        variant="ghost"
        label={texts.login.recover}
        accessibilityLabel={texts.login.recover}
        onPress={() => navigation.navigate('RecoverPassword')}
      />
      <Button
        variant="ghost"
        label={texts.login.signUp}
        accessibilityLabel={texts.login.signUp}
        onPress={() => navigation.navigate('SignUp')}
      />
    </Screen>
  );
}
