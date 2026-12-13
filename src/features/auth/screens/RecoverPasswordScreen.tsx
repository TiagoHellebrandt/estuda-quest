import { useState } from 'react';
import { View } from 'react-native';

import { accountText } from '../../../content/pt-BR.extras';
import { Button } from '../../../ui/Button';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';
import { TextField } from '../../../ui/TextField';
import { hasErrors, validateRecover } from '../logic/accountForms';
import { errorText } from '../logic/errorText';

export type RecoverPasswordScreenProps = {
  onSubmit: (email: string) => void;
  onBack: () => void;
};

// S04 Recuperar senha: só a tela, sem e-mail de verdade. A confirmação não diz se a conta
// existe, para ninguém descobrir e-mails cadastrados.
export function RecoverPasswordScreen({ onSubmit, onBack }: RecoverPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const errors = tried ? validateRecover({ email }) : {};

  const submit = () => {
    setTried(true);
    if (hasErrors(validateRecover({ email }))) return;
    onSubmit(email.trim());
    setSent(true);
  };

  return (
    <Screen scroll>
      <Text variant="title">{accountText.recoverTitle}</Text>
      <Text color="textSecondary">{accountText.recoverLead}</Text>
      <TextField
        label={accountText.email}
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setSent(false);
        }}
        error={errorText('email', errors.email)}
        autoComplete="email"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {sent ? (
        <View accessible accessibilityRole="alert" accessibilityLabel={accountText.linkSent}>
          <Text color="success">{accountText.linkSent}</Text>
        </View>
      ) : null}
      <Button
        label={accountText.sendLink}
        accessibilityLabel={accountText.sendLink}
        onPress={submit}
      />
      <Button
        variant="ghost"
        label={accountText.back}
        accessibilityLabel={accountText.back}
        onPress={onBack}
      />
    </Screen>
  );
}
