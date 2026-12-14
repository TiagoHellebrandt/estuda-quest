import { useState } from 'react';
import { View } from 'react-native';

import { accountText } from '@/content/pt-BR.extras';
import { makeStyles } from '@/theme';
import { Button, Card, GameHeader, GameIcon, MailSent, Screen, Text, TextField } from '@/ui';

import { useCountdown } from '../hooks/useCountdown';
import { maskEmail, validateRecover } from '../logic/accountForms';
import { recoverErrorText } from '../logic/errorText';

export type RecoverPasswordScreenProps = {
  onSubmit: (email: string) => void;
  onBack: () => void;
};

/** Tempo até poder pedir o link de novo, como no protótipo. */
const RESEND_SECONDS = 30;

/**
 * S04 Recuperar senha, como o protótipo RecuperarSenha: só a tela, sem e-mail de verdade. A
 * confirmação é a mesma exista ou não a conta, para ninguém descobrir e-mails cadastrados.
 */
export function RecoverPasswordScreen({ onSubmit, onBack }: RecoverPasswordScreenProps) {
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const resend = useCountdown(RESEND_SECONDS);
  const error = tried ? validateRecover({ email }).email : undefined;
  const t = accountText;

  const send = () => {
    setTried(true);
    if (validateRecover({ email }).email) return;
    const address = email.trim();
    onSubmit(address);
    setSentTo(address);
    resend.start();
  };

  const header = (
    <GameHeader title={t.recoverTitle} back={{ accessibilityLabel: t.back, onPress: onBack }} />
  );

  if (sentTo !== null) {
    const waiting = resend.left > 0;
    return (
      <Screen scroll header={header} contentStyle={styles.content}>
        <View style={styles.sent}>
          <MailSent />
          <Text variant="title" style={styles.center}>
            {t.sentTitle}
          </Text>
          <Text variant="lead" color="textSecondary" style={styles.narrow}>
            {t.sentBefore}
            <Text variant="leadStrong">{maskEmail(sentTo)}</Text>
            {t.sentAfter}
          </Text>
          <View style={styles.full}>
            <Button
              variant="formOutline"
              label={waiting ? t.resendIn(resend.left) : t.resend}
              accessibilityLabel={waiting ? t.resendIn(resend.left) : t.resend}
              disabled={waiting}
              onPress={() => {
                onSubmit(sentTo);
                resend.start();
              }}
            />
          </View>
          <View style={styles.full}>
            <Button label={t.back} accessibilityLabel={t.back} onPress={onBack} />
          </View>
          <Text variant="footnote" color="textSecondary" style={styles.narrow}>
            {t.sameMessage}
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll header={header} contentStyle={styles.content}>
      <Card variant="form" style={styles.intro}>
        <View style={styles.lock}>
          <GameIcon name="lock" size={28} strokeWidth={2.4} />
        </View>
        <Text variant="lead" style={styles.introText}>
          {t.recoverLead}
        </Text>
      </Card>
      <TextField
        variant="form"
        label={t.email}
        placeholder={t.emailPlaceholder}
        value={email}
        onChangeText={setEmail}
        error={recoverErrorText(error)}
        autoComplete="email"
        keyboardType="email-address"
        onSubmitEditing={send}
      />
      <Button label={t.sendLink} accessibilityLabel={t.sendLink} onPress={send} />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  content: { paddingHorizontal: t.space[16], paddingTop: t.space[8], gap: t.space[16] },
  intro: { flexDirection: 'row', alignItems: 'center', gap: t.size.formGap },
  introText: { flex: 1 },
  // o cadeado no quadrado amarelo com contorno de jogo, como no protótipo
  lock: {
    width: t.size.gameIcon,
    height: t.size.gameIcon,
    borderRadius: t.radius.gameIcon,
    backgroundColor: t.color.points,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sent: { alignItems: 'center', gap: t.space[16], paddingTop: t.space[20] },
  center: { textAlign: 'center' },
  // o protótipo limita o texto a 300 de largura
  narrow: { textAlign: 'center', maxWidth: t.size.narrowText },
  full: { alignSelf: 'stretch' },
}));
