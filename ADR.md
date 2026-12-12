# ADR: decisões do Estuda Quest

Decisões de 11/12/2026. Os extras (6 a 8) ficam fora da entrega obrigatória; ver o [README](README.md).

## 1. Design system

Texto marinho no botão azul (5,23; o branco do app atual dá 2,88), fonte Inter, a do site, e contorno preto com sombra
dura só na camada de jogo. Aprovado pelo Tiago. Detalhes em [design-system/](design-system/README.md).

## 2. Expo SDK 54 em vez do React Native CLI

**Decisão:** Expo SDK 54 (`expo@~54.0.38`), que traz o React Native 0.81.5 exigido pelo case, com React 19.1.0.
**Motivo:** testar no próprio celular pelo Expo Go, sem build nativo, e publicar correções sem passar pela loja, com
EAS Update.

**Custo:** o Expo Go só roda os módulos nativos que já traz; fora deles, e para erros nativos no Sentry, é preciso build
próprio. O EAS Update não entrega mudança nativa. No iPhone, o Expo Go da App Store só abre o SDK mais recente, então o
SDK 54 pede build próprio.

## 3. Dica de IA pré-gerada em lote

**Decisão:** uma dica por alternativa errada de cada questão, gerada em lote e revisada antes de ir ao ar: uma segunda
IA confere que a dica não entrega a resposta. O backend simulado serve a dica em streaming, com cancelamento, dica padrão
quando falha (timeout ou JSON quebrado) e limite Freemium de 3 por dia, com contador visível. **Motivo:** troca a
personalização em tempo real por custo menor e mais confiabilidade.

**Quando o aluno pede (proposta, falta o Tiago confirmar):** depois de marcar uma alternativa e antes de confirmar. Se a
marcada for errada, vem a dica dela, sem dizer qual é a certa; se for a certa, uma dica neutra da questão, no mesmo tom,
para não revelar se a escolha está certa.

## 4. Onde o Zod valida o conteúdo

Toda resposta da API passa pelo Zod. Nas missões do dia, que chegam da IA na hora, ele confere estrutura e limites de
negócio; se falhar, entram as missões padrão. Na dica, só o envelope (texto, tamanho máximo, id da questão), porque o
conteúdo já foi revisado no lote.

## 5. Anti-cola

Se o aluno sai do app durante a questão, o cronômetro continua, a questão perde o bônus de rapidez, aparece um aviso
neutro e o servidor registra o evento. O aviso não acusa: sair pode ter motivo legítimo, como uma ligação.

## 6 a 8. Extras

**6. Nível e roupas:** uma roupa por nível, do 2 ao 8, com as bloqueadas em sombra. Missões dão XP de nível, separado
dos pontos do ranking.

**7. Mapa em grade:** visto de cima, com trilhas retas, para a caminhada em 4 direções ficar natural.

**8. Privacidade no social:** com alunos menores, o social esbarra no ECA Digital (Lei 15.211/2025). Verificar a idade
por API (por exemplo, Didit) e liberar só para maiores foi descartado: cortaria o público jovem do Enem e tem custo.
**Decisão:** seguro pelo desenho. Sem foto, só apelido e personagem, o que reforça o motivo do avatar e do mapa; sem
chat aberto, só reações prontas. **Próximos passos, não implementados:** grupos por turma ou escola, controle dos pais,
denunciar e bloquear, filtro de apelidos.
