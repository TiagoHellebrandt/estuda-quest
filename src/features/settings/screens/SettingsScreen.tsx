import { View } from 'react-native';

import { settingsText } from '../../../content/pt-BR.extras';
import { makeStyles } from '../../../theme/makeStyles';
import { Button } from '../../../ui/Button';
import { Card } from '../../../ui/Card';
import { GameHeader } from '../../../ui/GameHeader';
import { Screen } from '../../../ui/Screen';
import { Text } from '../../../ui/Text';
import { SettingSwitch } from '../components/SettingSwitch';

export type SettingsValues = { streakReminder: boolean; dailyMissions: boolean; sounds: boolean };

export type SettingsScreenProps = {
  values: SettingsValues;
  onChange: (key: keyof SettingsValues, value: boolean) => void;
  onOpenPlan: () => void;
  onLogout: () => void;
  onOpenNotifications?: () => void;
  onBack?: () => void;
  /** Sair agora perderia respostas na fila: a tela avisa. */
  logoutBlocked?: boolean;
  /** Sair deu erro: a tela avisa, e o aluno pode tentar de novo. */
  logoutFailed?: boolean;
};

// S21 Configurações: só a tela; quem chama guarda os valores. Sem push de verdade.
export function SettingsScreen({
  values,
  onChange,
  onOpenPlan,
  onLogout,
  onOpenNotifications,
  onBack,
  logoutBlocked = false,
  logoutFailed = false,
}: SettingsScreenProps) {
  const styles = useStyles();
  return (
    <Screen
      scroll
      header={
        <GameHeader
          title={settingsText.title}
          back={onBack ? { accessibilityLabel: settingsText.back, onPress: onBack } : undefined}
        />
      }
    >
      <Text variant="subtitle">{settingsText.notificationsSection}</Text>
      <Card>
        <SettingSwitch
          testID="setting-streakReminder"
          label={settingsText.streakReminder}
          hint={settingsText.streakReminderHint}
          value={values.streakReminder}
          onChange={(v) => onChange('streakReminder', v)}
        />
        <SettingSwitch
          testID="setting-dailyMissions"
          label={settingsText.dailyMissions}
          hint={settingsText.dailyMissionsHint}
          value={values.dailyMissions}
          onChange={(v) => onChange('dailyMissions', v)}
        />
      </Card>
      {onOpenNotifications ? (
        <Button
          variant="secondary"
          icon="notifications-outline"
          label={settingsText.openNotifications}
          accessibilityLabel={settingsText.openNotifications}
          onPress={onOpenNotifications}
        />
      ) : null}

      <Text variant="subtitle">{settingsText.appSection}</Text>
      <Card>
        <SettingSwitch
          testID="setting-sounds"
          label={settingsText.sounds}
          hint={settingsText.soundsHint}
          value={values.sounds}
          onChange={(v) => onChange('sounds', v)}
        />
        <Text variant="caption" color="textSecondary">
          {settingsText.reduceMotionNote}
        </Text>
      </Card>

      <Text variant="subtitle">{settingsText.accountSection}</Text>
      <View style={styles.actions}>
        <Button
          variant="secondary"
          icon="sparkles"
          label={settingsText.plan}
          accessibilityLabel={settingsText.plan}
          onPress={onOpenPlan}
        />
        <Button
          variant="ghost"
          icon="log-out-outline"
          label={settingsText.logout}
          accessibilityLabel={settingsText.logout}
          onPress={onLogout}
        />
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
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  actions: { gap: t.space[8] },
}));
