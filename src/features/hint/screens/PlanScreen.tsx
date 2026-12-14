import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { useMe } from '@/lib/useMe';
import { makeStyles } from '@/theme';
import { Button, GameHeader, Screen, ScreenState, Text } from '@/ui';

import { HintBulbs } from '../components/HintBulbs';
import { PlanCard } from '../components/PlanCard';
import { PlanSkeleton } from '../components/PlanSkeleton';

/**
 * S17 Plano e dicas da IA, como no protótipo Plano: topo marinho com as dicas que sobram hoje,
 * os dois planos lado a lado e o botão do Premium. Só mostra: não há pagamento nem assinatura no app.
 */
export function PlanScreen() {
  const navigation = useNavigation();
  const styles = useStyles();
  const query = useMe();
  const [askedPremium, setAskedPremium] = useState(false);
  const status = query.data ? 'ready' : query.isError ? 'error' : 'loading';
  const plan = query.data?.user.plan;
  const quota = query.data?.hintQuota;

  return (
    <Screen
      scroll
      topInsetColor="dark"
      contentStyle={styles.content}
      header={
        <GameHeader
          tone="dark"
          title={texts.plan.title}
          back={{ accessibilityLabel: texts.plan.closeA11y, onPress: () => navigation.goBack() }}
        />
      }
    >
      {/* sem plano (erro ou carregando), o cartão de erro não fica por cima da faixa */}
      {plan && quota ? <View testID="plan-band" style={styles.band} /> : null}
      <ScreenState
        status={status}
        loadingLabel={texts.loading}
        skeleton={<PlanSkeleton />}
        error={{
          title: texts.plan.loadError,
          message: texts.plan.loadErrorMessage,
          retryLabel: texts.plan.retry,
          onRetry: () => void query.refetch(),
        }}
      >
        {plan && quota ? (
          <>
            <HintBulbs quota={quota} />
            <View style={styles.cards}>
              <PlanCard
                kind="freemium"
                current={plan === 'freemium'}
                name={texts.plan.freemium.name}
                price={texts.plan.freemium.price}
                items={texts.plan.freemium.items}
              />
              <PlanCard
                kind="premium"
                current={plan === 'premium'}
                name={texts.plan.premium.name}
                price={texts.plan.premium.price}
                highlight={texts.plan.premium.highlight}
                items={texts.plan.premium.items}
              />
            </View>
            <View style={styles.info}>
              <Text variant="bodyLong">{texts.plan.same}</Text>
            </View>
            {plan === 'freemium' ? (
              <Button
                variant="celebration"
                label={texts.plan.wantPremium}
                accessibilityLabel={texts.plan.wantPremium}
                onPress={() => setAskedPremium(true)}
              />
            ) : null}
            {askedPremium ? (
              <Text
                variant="label"
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={styles.center}
              >
                {texts.plan.notForSale}
              </Text>
            ) : null}
            <Text variant="footnote" color="textSecondary" style={styles.center}>
              {texts.plan.note}
            </Text>
          </>
        ) : null}
      </ScreenState>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  // recuos do protótipo: 4 em cima, 16 dos lados, 28 embaixo e 14 entre os blocos
  content: {
    paddingTop: t.space[4],
    paddingHorizontal: t.space[16],
    paddingBottom: t.space[24] + t.space[4],
    gap: t.size.planGap,
  },
  // o marinho desce até 300 da tela, contando o cabeçalho
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: t.size.planBand - t.size.headerHeight,
    backgroundColor: t.color.dark,
  },
  cards: { flexDirection: 'row', gap: t.size.headerGap },
  info: {
    backgroundColor: t.color.surface,
    borderRadius: t.radius.gameCard,
    boxShadow: t.shadow.card,
    paddingVertical: t.size.planCardPaddingV,
    paddingHorizontal: t.space[16],
  },
  center: { textAlign: 'center' },
}));
