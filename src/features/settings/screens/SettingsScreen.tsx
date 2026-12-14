import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { settingsText } from '@/content/pt-BR.extras';
import { makeStyles } from '@/theme';
import {
  Card,
  ConfirmSheet,
  GameHeader,
  GameIcon,
  PixelCharacter,
  type PixelCharacterProps,
  Screen,
  Text,
  TextLink,
  Toast,
  ToggleSwitch,
} from '@/ui';
import { PrivacySection } from '../components/PrivacySection';
import { SettingRow } from '../components/SettingRow';
import { SettingsSection } from '../components/SettingsSection';

export type SettingsValues = { streakReminder: boolean; reduceMotion: boolean; sounds: boolean };

export type SettingsScreenProps = {
  values: SettingsValues;
  onChange: (key: keyof SettingsValues, value: boolean) => void;
  /** Do GET /me; sem ele (carregando ou sem rede), o cartão do aluno e o plano não aparecem. */
  profile?: { name: string; level: number; avatar: PixelCharacterProps['look'] };
  plan?: { name: 'freemium' | 'premium'; hintsPerDay: number | null };
  version: string;
  onEditProfile: () => void;
  onOpenPlan: () => void;
  onOpenNotifications: () => void;
  onLogout: () => void;
  onBack?: () => void;
  /** Sair agora perderia respostas na fila: a tela avisa. */
  logoutBlocked?: boolean;
  /** Sair deu erro: a tela avisa, e o aluno pode tentar de novo. */
  logoutFailed?: boolean;
};

const TOAST_MS = 2200;

// S21 Configurações (Configuracoes.dc.html): só a tela; quem chama guarda os valores. O que não
// tem rota no contrato aparece como no protótipo e avisa que ainda não está disponível.
export function SettingsScreen({
  values,
  onChange,
  profile,
  plan,
  version,
  onEditProfile,
  onOpenPlan,
  onOpenNotifications,
  onLogout,
  onBack,
  logoutBlocked = false,
  logoutFailed = false,
}: SettingsScreenProps) {
  const styles = useStyles();
  const [unavailable, setUnavailable] = useState(false);
  const [asking, setAsking] = useState(false);
  const warn = () => setUnavailable(true);
  const hide = useCallback(() => setUnavailable(false), []);

  const toggle = (key: keyof SettingsValues, label: string, hint?: string) => (
    <ToggleSwitch
      value={values[key]}
      onChange={(v) => onChange(key, v)}
      accessibilityLabel={label}
      accessibilityHint={hint}
    />
  );

  return (
    <View style={styles.root}>
      <Screen
        scroll
        density="game"
        header={
          <GameHeader
            title={settingsText.title}
            back={onBack ? { accessibilityLabel: settingsText.back, onPress: onBack } : undefined}
          />
        }
      >
        {profile ? (
          <Card
            variant="panel"
            onPress={onEditProfile}
            accessibilityLabel={settingsText.editName(profile.name, profile.level)}
            style={styles.profile}
          >
            <View style={styles.circle}>
              <View style={styles.character}>
                <PixelCharacter look={profile.avatar} width={styles.sprite.width} />
              </View>
            </View>
            <View style={styles.texts}>
              <Text variant="subtitle">{profile.name}</Text>
              <Text variant="note" color="textSecondary">
                {settingsText.level(profile.level)}
              </Text>
            </View>
            <Text variant="noteBold" color="link">
              {settingsText.edit}
            </Text>
          </Card>
        ) : null}

        <SettingsSection title={settingsText.account}>
          <SettingRow
            icon="profile"
            title={settingsText.nameRow}
            sub={profile?.name}
            onPress={warn}
          />
          <SettingRow icon="mail" title={settingsText.emailRow} onPress={warn} />
          <SettingRow icon="lock" title={settingsText.passwordRow} onPress={warn} />
        </SettingsSection>

        <SettingsSection title={settingsText.preferences}>
          <SettingRow
            icon="activity"
            title={settingsText.reduceMotion}
            sub={settingsText.reduceMotionHint}
            trailing={toggle(
              'reduceMotion',
              settingsText.reduceMotion,
              settingsText.reduceMotionHint,
            )}
          />
          <SettingRow
            icon="sound"
            title={settingsText.sounds}
            trailing={toggle('sounds', settingsText.sounds)}
          />
          <SettingRow
            icon="time"
            title={settingsText.streakReminder}
            sub={
              values.streakReminder ? settingsText.streakReminderOn : settingsText.streakReminderOff
            }
            trailing={toggle('streakReminder', settingsText.streakReminder)}
          />
          <SettingRow
            icon="bell"
            block
            title={settingsText.notificationsRow}
            sub={settingsText.notificationsRowHint}
            onPress={onOpenNotifications}
          />
        </SettingsSection>

        {plan ? (
          <SettingsSection title={settingsText.planSection}>
            <SettingRow
              icon="gem"
              tone="points"
              block
              title={settingsText.planName[plan.name]}
              sub={settingsText.planHints(plan.hintsPerDay)}
              onPress={onOpenPlan}
            />
          </SettingsSection>
        ) : null}

        <PrivacySection onUnavailable={warn} />

        <SettingsSection title={settingsText.about}>
          <SettingRow icon="help" title={settingsText.help} onPress={warn} />
          <SettingRow icon="doc" title={settingsText.terms} onPress={warn} />
          <SettingRow icon="star" title={settingsText.version} sub={version} />
        </SettingsSection>

        <Card
          variant="panel"
          onPress={() => setAsking(true)}
          accessibilityLabel={settingsText.logout}
          style={styles.logout}
        >
          <GameIcon name="logout" size={LOGOUT_ICON} color="danger" strokeWidth={2.1} />
          <Text variant="bodyStrong" color="danger">
            {settingsText.logout}
          </Text>
        </Card>
        {logoutBlocked ? (
          <Text accessibilityRole="alert" color="textSecondary">
            {settingsText.logoutPending}
          </Text>
        ) : null}
        {logoutFailed ? (
          <Text accessibilityRole="alert" color="textSecondary">
            {settingsText.logoutFailed}
          </Text>
        ) : null}
        <View style={styles.delete}>
          <TextLink
            label={settingsText.deleteAccount}
            onPress={warn}
            variant="note"
            color="textSecondary"
          />
        </View>
      </Screen>
      <View style={styles.toast} pointerEvents="box-none">
        <Toast
          visible={unavailable}
          message={settingsText.unavailable}
          onHide={hide}
          tone="inverse"
          duration={TOAST_MS}
        />
      </View>
      <ConfirmSheet
        danger
        visible={asking}
        title={settingsText.logoutTitle}
        text={settingsText.logoutText}
        stay={{ label: settingsText.cancel, onPress: () => setAsking(false) }}
        leave={{
          label: settingsText.logoutConfirm,
          onPress: () => {
            setAsking(false);
            onLogout();
          },
        }}
      />
    </View>
  );
}

const LOGOUT_ICON = 22;

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: t.space[12] },
  circle: {
    width: t.size.settingAvatar,
    height: t.size.settingAvatar,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.selected,
    overflow: 'hidden',
  },
  character: {
    position: 'absolute',
    left: -t.size.settingCharacterLeft,
    top: t.size.settingCharacterTop,
  },
  sprite: { width: t.size.settingCharacter },
  texts: { flex: 1, minWidth: 0 },
  logout: {
    minHeight: t.size.rowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
  },
  delete: { alignItems: 'center' },
  toast: { position: 'absolute', left: 0, right: 0, bottom: t.space[24] },
}));
