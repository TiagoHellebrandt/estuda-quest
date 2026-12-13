import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Text } from '@/ui';

export type PlanCardProps = {
  kind: 'freemium' | 'premium';
  current: boolean;
  name: string;
  price: string;
  /** Primeiro item, em negrito (o "Dicas sem limite" do Premium). */
  highlight?: string;
  items: readonly string[];
};

/**
 * Cartão de um plano, como no protótipo Plano. O Freemium é branco, com contorno azul quando é o
 * plano do aluno; o Premium é amarelo, com contorno preto e sombra dura. O selo SEU PLANO guarda
 * o lugar nos dois, para os cartões ficarem alinhados, e só aparece no plano do aluno.
 */
export function PlanCard({ kind, current, name, price, highlight, items }: PlanCardProps) {
  const styles = useStyles();
  const premium = kind === 'premium';
  return (
    <View
      testID={`plan-card-${kind}`}
      style={[
        styles.card,
        premium ? styles.premium : styles.freemium,
        !premium && current && styles.current,
      ]}
    >
      <View
        accessible={current}
        accessibilityLabel={current ? texts.plan.current[kind] : undefined}
        importantForAccessibility={current ? 'yes' : 'no-hide-descendants'}
        accessibilityElementsHidden={!current}
        style={[styles.tag, premium ? styles.tagDark : styles.tagLight, !current && styles.hidden]}
      >
        <Text variant="tag" color={premium ? 'onDark' : 'text'}>
          {texts.plan.yourPlan}
        </Text>
      </View>
      <Text variant="cardTitle" accessibilityRole="header">
        {name}
      </Text>
      <Text variant={premium ? 'priceNote' : 'price'}>{price}</Text>
      <View accessibilityRole="list">
        {highlight ? <Item text={highlight} strong /> : null}
        {items.map((item) => (
          <Item key={item} text={item} />
        ))}
      </View>
    </View>
  );
}

function Item({ text, strong = false }: { text: string; strong?: boolean }) {
  const styles = useStyles();
  const variant = strong ? 'smallStrong' : 'small';
  return (
    <View style={styles.item}>
      <Text variant={variant} accessible={false}>
        {'•'}
      </Text>
      <Text variant={variant} style={styles.itemText}>
        {text}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    flex: 1,
    minWidth: 0,
    gap: t.space[8],
    borderRadius: t.radius.gameCard,
    paddingVertical: t.size.planCardPaddingV,
    paddingHorizontal: t.space[16],
  },
  freemium: { backgroundColor: t.color.surface, boxShadow: t.shadow.card },
  current: { borderWidth: t.size.gameBorder, borderColor: t.color.primary },
  premium: {
    backgroundColor: t.color.points,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: t.radius.tag,
    paddingVertical: t.size.tagPaddingV,
    paddingHorizontal: t.size.tagPaddingH,
  },
  tagLight: { backgroundColor: t.color.background },
  tagDark: { backgroundColor: t.color.dark },
  hidden: { opacity: 0 },
  item: { flexDirection: 'row', gap: t.space[8] },
  itemText: { flex: 1 },
}));
