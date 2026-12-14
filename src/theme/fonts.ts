import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_400Regular_Italic } from '@expo-google-fonts/inter/400Regular_Italic';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_600SemiBold_Italic } from '@expo-google-fonts/inter/600SemiBold_Italic';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Inter_700Bold_Italic } from '@expo-google-fonts/inter/700Bold_Italic';
import { Inter_900Black } from '@expo-google-fonts/inter/900Black';
import { Inter_900Black_Italic } from '@expo-google-fonts/inter/900Black_Italic';
import { PixelifySans_500Medium } from '@expo-google-fonts/pixelify-sans/500Medium';
import { PixelifySans_700Bold } from '@expo-google-fonts/pixelify-sans/700Bold';

// As famílias que o tokens.fontFamily e o tokens.pixelFontFamily podem devolver: a Inter e a
// Pixelify Sans (500 no topo do resultado, 700 no título do Entrar). O app carrega com
// useFonts(appFonts) do expo-font antes de mostrar a primeira tela.
export const appFonts = {
  Inter_400Regular,
  Inter_400Regular_Italic,
  Inter_600SemiBold,
  Inter_600SemiBold_Italic,
  Inter_700Bold,
  Inter_700Bold_Italic,
  Inter_900Black,
  Inter_900Black_Italic,
  PixelifySans_500Medium,
  PixelifySans_700Bold,
};
