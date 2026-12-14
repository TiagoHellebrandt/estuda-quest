# ADR: decisões do Estuda Quest

Decisões de 11 e 12/12/2026; limites conferidos no código em 14/12. As de 1 a 7 são o núcleo do case.

## 1. Expo SDK 54 (RN 0.81) em vez do CLI puro

Usei o Expo por escolha consciente, embora sempre tenha usado o React Native CLI (base do app da Estuda.com).

- **Motivos:** `npx expo prebuild` gera `android/` e `ios/` quando precisar; atualização OTA pelo EAS Update; teste na
  hora pelo Expo Go; a [documentação do React Native](https://reactnative.dev/docs/environment-setup) recomenda um
  framework e cita o Expo (consultada em 13/12/2026).
- **Custo aceito:** depender das versões do Expo; módulo nativo fora do Expo Go pede development build.

## 2. Pontos

Acerto 10; menos de 30 s, +5; streak ativo, total × 1,2: `(10 + 5) × 1,2 = 18`. Função pura, igual no app (otimista) e
no mock (vale).

## 3. Desempate do ranking

Fica na frente quem chegou primeiro à pontuação (horário do servidor); depois, o id. A linha do aluno vem à parte, para
aparecer em qualquer página.

## 4. Fila offline

A resposta entra numa fila no AsyncStorage, com uuid v4, e sai em ordem quando a conexão volta. Se o `POST /answers`
der 500 depois de gravar, o reenvio usa o mesmo uuid. Até confirmar, os pontos aparecem como pendentes.

## 5. API mock

MSW dentro do app, com os mesmos handlers do Jest e as falhas do PDF. Um comando só, sem servidor à parte.

## 6. Dica de IA pré-gerada

Uma por alternativa errada, para ser gerada em lote e revisada antes do ar: mais barata e confiável que em tempo real.
Só aparece depois do erro, em streaming, com Parar, timeout e dica padrão; 3 por dia no Freemium. O caminho com
`expo/fetch` está testado, mas com o mock o app chama o gerador direto, porque o `expo/fetch` não passa pelo MSW.

## 7. Zod

Toda resposta da API passa pelo Zod. Missões do dia: estrutura e limites de negócio, senão as padrão. Dica: só o
envelope, porque o conteúdo é revisado no lote.

## Limites conhecidos

- **Mock em memória:** ao reabrir o app com rede, ele pede login e o progresso volta ao começo.
- **Offline:** dos dados do servidor, além da fila, só o bloco atual, o próximo e a flag ficam salvos (do aparelho,
  também as configurações, quem já criou o personagem e as conquistas celebradas); reaberto sem rede, o Mapa mostra
  erro.
- **Trapaça:** o gabarito vai no bloco (resposta na hora, sem rede), e um aparelho adulterado pode mentir o tempo
  dentro do limite da questão.
- **Fuso:** São Paulo fixo em UTC−3; se o horário de verão voltar, muda uma função.
- **Erros:** o reporter só escreve no console em desenvolvimento. O Sentry nativo pediria build próprio. No iOS, um erro
  que se repete no bloco ou no resultado só sai reabrindo o app.
- **Aparelho:** o app abriu no Expo Go em 13/12; o fluxo do Maestro (`.maestro/block-flow.yaml`) nunca rodou num
  aparelho. Os prints do protótipo × app são do navegador.
- **Dica:** `src/api/hintStream.ts` importa o mock (ver decisão 6), então o mock vai junto no app.
- **Pontos animados:** a animação corre na thread de UI, mas o `useAnimatedNumber` troca o número na tela pelo JS, a
  cada inteiro. Os 60 fps não foram medidos.
- **Só tela:** sem rota no contrato, cadastro e senha não enviam nada e Notificações abre vazia. Nas Configurações,
  "Reduzir movimento" vale de verdade; lembrete e sons só guardam a escolha (sem push nem som), e conta, privacidade,
  ajuda, termos e excluir conta avisam que ainda não estão disponíveis.
- **Primeiro login:** o contrato não diz se é o primeiro acesso; o aparelho guarda quem já criou o personagem. O Criar
  avatar só abre depois do login digitado, nunca ao reabrir o app com a sessão salva.
- **Logo:** o protótipo não tem logotipo; o toque longo do painel de falhas fica no título das Boas-vindas e do Mapa.
- **Criar avatar:** cor da roupa e parte de baixo mudam só a prévia, porque o contrato `Avatar` não as guarda. Pele,
  cabelo e cor do cabelo salvos acima da 5ª opção abrem na última (`withinPrototype`) e são gravados assim em "Começar
  a trilha"; isso só acontece no primeiro login. Fechar segue para a trilha sem salvar e marca, no aparelho, o
  personagem como criado.
- **Contorno de jogo fora da gamificação:** o selo do Criar avatar e o cadeado e o envelope do Recuperar senha levam
  contorno preto e sombra dura, como no protótipo.

## Extras, fora da entrega obrigatória

- **Social:** seguir, pesquisar alunos e ver o perfil de outro aluno; as reações prontas ainda não foram feitas.
- **Anti-cola:** sair do app na questão tira o bônus de rapidez, com aviso neutro e registro no servidor.
- **Nível e roupas:** 7 roupas, dos níveis 2 a 8; (N + 1) × 100 de XP por nível, separado dos pontos do ranking.
- **Mapa em grade,** visto de cima, para andar em 4 direções.
- **Privacidade:** há alunos menores (ECA Digital, Lei 15.211/2025). Verificar idade por API foi descartado (corta o
  público jovem e custa). O social é seguro pelo desenho: apelido e personagem, sem foto nem chat.
