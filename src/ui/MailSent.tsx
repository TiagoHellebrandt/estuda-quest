import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '../theme/useTheme';

// O envelope com o selo de enviado do protótipo RecuperarSenha, desenhado no quadro de 180 × 150
// dele: envelope de 140 × 92 com contorno de 3 por fora e sombra dura, selo verde de 40 com borda
// branca. Decorativo: o título ao lado diz o que aconteceu.
export function MailSent() {
  const { color } = useTheme();
  return (
    <Svg width={180} height={150} viewBox="0 0 180 150" accessible={false}>
      <Rect x={23} y={33} width={146} height={98} rx={10} fill={color.gameOutline} />
      <Rect x={20} y={30} width={146} height={98} rx={10} fill={color.gameOutline} />
      <Rect x={23} y={33} width={140} height={92} rx={7} fill={color.surface} />
      <Path d="M26 36l64 46 64-46" fill="none" stroke={color.gameOutline} strokeWidth={3} />
      <Circle cx={151} cy={35} r={23} fill={color.surface} />
      <Circle cx={151} cy={35} r={20} fill={color.success} />
      <Path
        d="M5 12l5 5L20 7"
        transform="translate(140 24) scale(0.9167)"
        fill="none"
        stroke={color.onCelebration}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
