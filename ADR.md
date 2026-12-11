# ADR: decisões do Estuda Quest

Decisões tomadas em 11/12/2026. Os extras (6 a 8) estão fora da entrega obrigatória; ver o [README](README.md).

## 1. Design system

Texto marinho no botão azul (5,23; o branco do app atual dá 2,88), fonte Inter, a do site, e contorno preto com sombra
dura só na camada de jogo. Aprovado pelo Tiago. Detalhes em [design-system/](design-system/README.md).

## 2. Expo SDK 54 em vez do React Native CLI

**Decisão:** Expo SDK 54 (`expo@~54.0.38`), que traz o React Native 0.81.5 exigido pelo case, com React 19.1.0.

**Motivo:** testar no próprio celular pelo Expo Go, sem build nativo, e publicar correções sem passar pela loja, com
EAS Update.

**Custo:**
- O Expo Go só roda os módulos nativos que já traz; uma biblioteca nativa fora dele exige build próprio.
- O EAS Update entrega só JavaScript e assets; mudança nativa ainda passa pela loja.
- No iPhone, o Expo Go da App Store só abre o SDK mais recente. Para testar o SDK 54 no iPhone, é preciso build próprio.
- No Expo Go, o Sentry só capta erros de JavaScript; erros nativos pedem build próprio.

## 3. Dica de IA pré-gerada em lote

**Decisão:** uma dica por alternativa errada de cada questão, gerada em lote e revisada antes de ir ao ar: uma segunda
IA confere que a dica não entrega a resposta. O backend simulado serve a dica em streaming, com cancelamento, dica padrão
quando falha (timeout ou JSON quebrado, como o case pede) e limite Freemium de 3 por dia, com contador visível.

**Quando o aluno pede (proposta, falta o Tiago confirmar):** depois de marcar uma alternativa e antes de confirmar. Se a
marcada for errada, vem a dica dela: por que esse raciocínio falha, sem dizer qual é a certa. Se for a certa, vem uma dica
neutra da questão, no mesmo tom e tamanho, para a dica não revelar se a escolha está certa.

**Motivo:** troca a personalização em tempo real por custo menor e mais confiabilidade. A dica é conferida antes de
chegar ao aluno, e não no momento em que ele pede.

## 4. Onde o Zod valida o conteúdo

Toda resposta da API passa pelo Zod. Nas missões do dia, que chegam da IA na hora, o Zod confere estrutura e limites de
negócio; se falhar, entram as missões padrão. Na dica, valida só o envelope (texto, tamanho máximo, id da questão),
porque o conteúdo já foi revisado no lote.

## 5. Anti-cola

Se o aluno sai do app durante a questão, o cronômetro continua, a questão perde o bônus de rapidez, aparece um aviso
neutro e o servidor registra o evento. O aviso não acusa, porque sair pode ter motivo legítimo, como uma ligação.

## 6. Extra: nível e roupas no perfil

Cada nível libera uma roupa, numa coleção finita do nível 2 ao 8; as bloqueadas aparecem em sombra preta. As missões
dão XP de nível, separado dos pontos, para não mexer no ranking semanal.

## 7. Extra: mapa visto de cima, em grade

Trilhas retas em grade, para a caminhada em 4 direções ficar natural.

## 8. Extra: privacidade no social

**Risco:** o social com alunos menores de idade esbarra no ECA Digital (Lei 15.211/2025).

**Descartado:** verificar a idade com uma API (por exemplo, Didit) e liberar o social só para maiores. Cortaria o
público jovem, grande parte dos alunos de Enem, e a API tem custo.

**Decisão:** o social é seguro pelo desenho. O aluno não envia foto: aparece só com apelido e personagem. Não há chat
aberto, só reações prontas. Isso também reforça o motivo do avatar e do mapa.

**Próximos passos, não implementados:** grupos por turma ou escola, controle dos pais, botão de denunciar e bloquear,
filtro de apelidos.
