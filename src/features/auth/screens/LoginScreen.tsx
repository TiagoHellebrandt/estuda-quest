import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';

import type { RootStackParams } from '@/lib/navigation';
import { useServices } from '@/lib/services';
import { texts } from '@/content/pt-BR';
import { makeStyles, useTheme } from '@/theme';
import {
  Button,
  GameIcon,
  IconButton,
  PixelCharacter,
  SkyScene,
  Text,
  TextField,
  useBob,
} from '@/ui';

import { useLogin } from '../hooks/useLogin';

/** A conta de demonstração dos botões de exemplo (o app de demonstração roda sobre o mock). */
export type DemoAccount = { email: string; password: string; wrongPassword: string };

type Props = NativeStackScreenProps<RootStackParams, 'Login'> & { demo?: DemoAccount };

/** O personagem do Entrar: camisa amarela, boné e bolsa (as roupas dos níveis 2 e 3). */
const LOOK = {
  skinTone: 1,
  hairStyle: 0,
  hairColor: 0,
  equippedItemIds: ['outfit-1', 'outfit-2'],
} as const;

/**
 * S02 Entrar (Entrar.dc.html): céu azul com o personagem e "Estuda Quest" em fonte pixel; a folha
 * branca com o formulário, o olho da senha, Esqueci minha senha, Entrar, Criar conta, os exemplos
 * da conta de demonstração e a nota da renovação. Com a senha em foco o personagem tapa os olhos;
 * com a senha à mostra, espia por entre os dedos.
 */
export function LoginScreen({ navigation, route, demo }: Props) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useServices();
  const expired = useStore(session, (s) => s.signOutReason === 'expired');
  const login = useLogin();
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const bob = useBob();
  const { size, welcome } = theme;
  const hands = passwordFocused ? (showPassword ? 'peek' : true) : false;
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      bounces={false}
    >
      <SkyScene
        testID="login"
        color={welcome.loginSky}
        height={size.loginSky}
        grass={size.loginGrass}
        grassEdge={size.loginGrassEdge}
        clouds={[{ x: size.loginCloudX, y: size.loginCloudY, pixel: size.loginCloudPixel }]}
      >
        <Animated.View testID="login-character" style={[styles.character, bob]}>
          <PixelCharacter
            look={LOOK}
            colors={{ shirt: welcome.yellowShirt, hair: welcome.hair }}
            width={size.loginCharacter}
            coverEyes={hands}
          />
        </Animated.View>
      </SkyScene>
      <Text variant="pixelTitle" style={styles.brand}>
        {texts.login.brand}
      </Text>
      <View style={[styles.back, { top: insets.top + size.headerMargin }]}>
        <IconButton
          variant="sky"
          gameIcon="back"
          accessibilityLabel={texts.login.back}
          onPress={() => navigation.goBack()}
        />
      </View>
      <View style={[styles.sheet, { paddingBottom: size.screenMargin + insets.bottom }]}>
        <Text variant="loginTitle" accessibilityRole="header">
          {texts.login.title}
        </Text>
        {expired ? <Text accessibilityLiveRegion="polite">{texts.login.expired}</Text> : null}
        {route.params?.signUpUnavailable ? (
          <Text accessibilityLiveRegion="polite">{texts.login.signUpUnavailable}</Text>
        ) : null}
        {login.formError ? (
          <View accessible accessibilityRole="alert" style={styles.alert}>
            <GameIcon name="lock" size={20} color="danger" strokeWidth={2.1} />
            <Text variant="captionStrong" accessibilityLiveRegion="polite" style={styles.alertText}>
              {login.formError}
            </Text>
          </View>
        ) : null}
        <TextField
          variant="form"
          label={texts.login.email}
          accessibilityLabel={texts.login.emailA11y}
          placeholder={texts.login.emailPlaceholder}
          value={login.email}
          onChangeText={login.setEmail}
          error={login.fieldErrors.email}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          variant="form"
          label={texts.login.password}
          accessibilityLabel={texts.login.passwordA11y}
          placeholder={texts.login.passwordPlaceholder}
          value={login.password}
          onChangeText={login.setPassword}
          onFocus={() => setPasswordFocused(true)}
          onBlur={() => setPasswordFocused(false)}
          error={login.fieldErrors.password}
          secure={!showPassword}
          autoComplete="password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={login.submit}
          trailing={
            <IconButton
              variant="field"
              gameIcon={showPassword ? 'eyeOff' : 'eye'}
              color="textSecondary"
              accessibilityLabel={
                showPassword ? texts.login.hidePassword : texts.login.showPassword
              }
              onPress={() => {
                setShowPassword((value) => !value);
                // como no protótipo: o olho mantém o personagem com as mãos no rosto
                setPasswordFocused(true);
              }}
            />
          }
        />
        <View style={styles.forgot}>
          <Button
            variant="link"
            hitHeight={size.headerButton}
            label={texts.login.recover}
            accessibilityLabel={texts.login.recover}
            onPress={() => navigation.navigate('RecoverPassword')}
          />
        </View>
        <Button
          tall
          label={login.sending ? texts.login.sending : texts.login.submit}
          accessibilityLabel={texts.login.submitA11y}
          onPress={login.submit}
          disabled={login.sending}
        />
        <View style={styles.signUp}>
          <Text variant="sheetText" color="textSecondary">
            {texts.login.noAccount}
          </Text>
          <Button
            variant="link"
            hitHeight={theme.typography.rowTitle.lineHeight}
            label={texts.login.signUp}
            accessibilityLabel={texts.login.signUp}
            onPress={() => navigation.navigate('SignUp')}
          />
        </View>
        {demo ? (
          <View style={styles.examples}>
            <Button
              variant="linkSmall"
              hitHeight={size.headerButton}
              label={texts.login.exampleLogin}
              accessibilityLabel={texts.login.exampleLogin}
              onPress={() => void login.sendExample(demo.email, demo.password)}
              disabled={login.sending}
            />
            <Button
              variant="linkSmall"
              hitHeight={size.headerButton}
              label={texts.login.exampleWrongPassword}
              accessibilityLabel={texts.login.exampleWrongPassword}
              onPress={() => void login.sendExample(demo.email, demo.wrongPassword)}
              disabled={login.sending}
            />
          </View>
        ) : null}
        <Text variant="footnote" color="textSecondary" style={styles.note}>
          {texts.login.renewNote}
        </Text>
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.color.surface },
  scroll: { flexGrow: 1 },
  character: {
    position: 'absolute',
    left: t.size.loginCharacterX,
    bottom: t.size.loginCharacterY,
  },
  brand: { position: 'absolute', left: t.size.loginTitleX, top: t.size.loginTitleY },
  back: { position: 'absolute', left: t.size.headerMargin },
  sheet: {
    flexGrow: 1,
    marginTop: t.size.loginSheet - t.size.loginSky,
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.sheet,
    borderTopRightRadius: t.radius.sheet,
    paddingTop: t.space[24],
    paddingHorizontal: t.size.screenMargin,
    gap: t.size.planGap,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.size.headerGap,
    backgroundColor: t.color.dangerSurface,
    borderRadius: t.radius.alternative,
    padding: t.space[12],
  },
  alertText: { flex: 1 },
  forgot: { alignItems: 'flex-end', marginTop: -(t.space[4] + t.space[4] / 2) },
  signUp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  examples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: t.space[8],
  },
  note: { textAlign: 'center' },
}));
