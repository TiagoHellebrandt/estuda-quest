# Estuda Quest

Módulo de gamificação do app do aluno, feito para o case de Desenvolvedor(a) Mobile da Estuda.com.

**Etapa atual:** design system, protótipos (feitos no Claude Design, fora deste repositório) e spec aprovados. A
implementação começa pelo devloop, na ordem do [SDD](docs/SDD.md).

- [Design system](design-system/README.md)
- [Requisitos do case](docs/REQUIREMENTS.md)
- [Spec (SDD)](docs/SDD.md) e [dados e API simulada](docs/DATA-API.md)
- [Decisões (ADR)](ADR.md)
- [Registro do uso de IA](AI_LOG.md)
- [Regras para a IA](CLAUDE.md)

## Escopo e extras

O MVP cobre tudo o que o case pede, listado em [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). Ele é a entrega obrigatória e
vem primeiro.

Os extras abaixo foram escolha do Tiago para deixar o produto melhor. Ficam separados do núcleo e fora da entrega
obrigatória:

- **Social (seguir, ver o perfil de outro aluno, pesquisar):** estudar com companhia motiva mais. O ranking já é um
  pouco social, e o social leva isso adiante.
- **Mapa lo-fi, com baús e caminhada:** jogos aconchegantes lo-fi estão em alta, porque as pessoas querem fugir das redes
  sociais. Para quem estuda pesado para o Enem, um joguinho dentro do app alivia a tensão.
- **Roupas por nível:** recompensa visível de progresso.
- **Animações do personagem**, como tapar os olhos quando o aluno digita a senha.

Privacidade no social: como há alunos menores de idade, o social é seguro pelo desenho. O aluno aparece só com apelido
e personagem, sem foto, e em vez de chat aberto há só reações prontas. Verificar a idade com uma API foi descartado,
porque cortaria o público jovem e tem custo. Detalhes no [ADR](ADR.md), em "Extras".

## Como trabalhei

O Tiago coordenou tudo pelo Claude Duet, no celular, ligado a uma sessão do Claude Code numa VPS. A IA executa e ele
decide: cada etapa (design system, protótipos, spec) só avança com a aprovação dele. Na fase do código, o trabalho
segue pelo devloop, um ciclo de agentes guiado pela spec, com o teste antes da regra. Ele revisa o código de tempos em
tempos. O registro dos prompts, dos erros da IA e do que foi recusado está no [AI_LOG](AI_LOG.md).

**Plano de qualidade:** SonarQube para acompanhar bugs, código duplicado e cobertura, na versão Community em Docker na
VPS ou no SonarCloud.

## Histórico

Os primeiros commits, de 11/12/2026, foram refeitos uma vez: o `AI_LOG.md` perdeu menções a infraestrutura pessoal e
ganhou prompts mais claros. Os outros arquivos, as mensagens e as datas ficaram iguais. Os commits com o mesmo horário
foram criados em sequência, de uma vez. Daqui em diante, o histórico não é reescrito: um commit por passo, em português.
