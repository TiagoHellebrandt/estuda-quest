import type { Difficulty, Subject } from '@/domain/schemas';

// Questões originais do mock, escritas para o case (nada copiado do site da Estuda.com).
// Cada alternativa errada traz a sua dica, revisada para orientar sem entregar a resposta.

export type RawAlternative = { text: string; hint?: string }; // sem dica = a correta
export type RawQuestion = {
  statement: string;
  difficulty: Difficulty;
  alternatives: RawAlternative[];
};
export type RawBlock = { subject: Subject; questions: RawQuestion[] };

const right = (text: string): RawAlternative => ({ text });
const wrong = (text: string, hint: string): RawAlternative => ({ text, hint });

export const RAW_BLOCKS: RawBlock[] = [
  {
    subject: 'quimica',
    questions: [
      {
        statement: 'Qual destas misturas é homogênea?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'Água com areia',
            'Repare se dá para ver duas partes separadas no copo. Uma mistura homogênea tem uma fase só.',
          ),
          wrong(
            'Água com óleo',
            'Deixe o copo parado e pense no que acontece: formam camadas? Mistura homogênea não forma camadas.',
          ),
          right('Água com sal dissolvido'),
          wrong(
            'Granito',
            'Olhe de perto a superfície dessa rocha: há grãos de cores diferentes? Isso indica mais de uma fase.',
          ),
        ],
      },
      {
        statement: 'Quantos prótons tem um átomo de carbono?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            '12 prótons',
            'Esse é o número de massa do isótopo mais comum, que soma prótons e nêutrons. Os prótons são só uma parte.',
          ),
          wrong(
            '3 prótons',
            'Procure o carbono na tabela periódica. O número de prótons é o número atômico do elemento.',
          ),
          wrong(
            '14 prótons',
            'Esse valor lembra o carbono-14, usado em datação, mas é número de massa. Olhe o número atômico.',
          ),
          right('6 prótons'),
        ],
      },
      {
        statement: 'Qual é o pH de uma solução neutra a 25 °C?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            'pH 1',
            'pH 1 indica uma solução muito ácida, como o suco do estômago. Pense em onde a água pura fica na escala.',
          ),
          right('pH 7'),
          wrong(
            'pH 14',
            'pH 14 indica uma solução muito básica, como a soda cáustica. A neutra não puxa para nenhum dos lados.',
          ),
          wrong(
            'pH 10',
            'pH 10 é básico, como a água com sabão. Uma solução neutra não é ácida nem básica.',
          ),
        ],
      },
      {
        statement:
          'Na reação 2 H₂ + O₂ → 2 H₂O, quantas moléculas de água se formam com 4 moléculas de H₂ e oxigênio suficiente?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            '2 moléculas',
            'O coeficiente da equação vale para 2 moléculas de H₂. Veja quantas o enunciado usa e mantenha a proporção.',
          ),
          right('4 moléculas'),
          wrong(
            '6 moléculas',
            'Siga só a proporção da equação: para cada molécula de H₂ que reage, quantas de água aparecem?',
          ),
          wrong(
            '8 moléculas',
            'Talvez você tenha contado átomos em vez de moléculas. Compare os coeficientes de H₂ e de H₂O.',
          ),
        ],
      },
      {
        statement: 'Qual é a massa molar do CO₂? (C = 12 g/mol, O = 16 g/mol)',
        difficulty: 'hard',
        alternatives: [
          wrong(
            '28 g/mol',
            'Esse valor seria do CO, com um oxigênio só. Conte quantos átomos de oxigênio a fórmula tem.',
          ),
          wrong(
            '32 g/mol',
            'Esse valor considera só uma parte da molécula. Some a massa de cada átomo da fórmula.',
          ),
          wrong(
            '40 g/mol',
            'Confira a massa de cada elemento no enunciado e quantas vezes cada um aparece na fórmula.',
          ),
          right('44 g/mol'),
        ],
      },
    ],
  },
  {
    subject: 'fisica',
    questions: [
      {
        statement: 'Um carro percorre 120 km em 2 horas. Qual é a velocidade média?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            '240 km/h',
            'Você multiplicou distância por tempo. Velocidade média é a distância dividida pelo tempo.',
          ),
          right('60 km/h'),
          wrong(
            '122 km/h',
            'Somar distância e tempo mistura unidades diferentes. Pense em quantos km o carro faz em cada hora.',
          ),
          wrong(
            '30 km/h',
            'Confira a divisão: em 2 horas o carro fez 120 km. Quanto ele faz em uma hora?',
          ),
        ],
      },
      {
        statement: 'Qual é a unidade de força no Sistema Internacional?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'Joule',
            'Joule mede energia e trabalho. Pense na unidade que aparece quando você calcula F = m · a.',
          ),
          wrong(
            'Watt',
            'Watt mede potência, que é energia por segundo. A força tem outra unidade.',
          ),
          right('Newton'),
          wrong(
            'Pascal',
            'Pascal mede pressão, que é força dividida por área. A unidade de força vem antes dessa divisão.',
          ),
        ],
      },
      {
        statement: 'Um objeto de 2 kg sofre uma força resultante de 10 N. Qual é a aceleração?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            '20 m/s²',
            'Você multiplicou força e massa. Pela segunda lei, F = m · a: isole a aceleração.',
          ),
          wrong(
            '12 m/s²',
            'Somar força e massa não tem sentido físico. Use F = m · a e isole a aceleração.',
          ),
          wrong(
            '0,2 m/s²',
            'Você dividiu a massa pela força. Isole a aceleração em F = m · a e confira a ordem da divisão.',
          ),
          right('5 m/s²'),
        ],
      },
      {
        statement:
          'Uma pedra cai do repouso e leva 2 s para chegar ao chão. Com g = 10 m/s², qual é a velocidade ao tocar o chão?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            '10 m/s',
            'Essa é a velocidade depois de 1 s de queda. Use v = g · t com o tempo do enunciado.',
          ),
          right('20 m/s'),
          wrong(
            '40 m/s',
            'Talvez você tenha usado t² ou dobrado a conta. Para a velocidade, a fórmula é v = g · t.',
          ),
          wrong(
            '5 m/s',
            'Dividir g pelo tempo não dá velocidade. Na queda livre, a velocidade cresce com o tempo.',
          ),
        ],
      },
      {
        statement:
          'Um resistor de 10 Ω está ligado a uma bateria de 20 V. Qual é a potência dissipada?',
        difficulty: 'hard',
        alternatives: [
          wrong(
            '2 W',
            'Esse número é a corrente em ampères, não a potência. Depois de achar a corrente, use P = U · i.',
          ),
          wrong(
            '200 W',
            'Você multiplicou tensão e resistência. A potência também sai de P = U² / R.',
          ),
          right('40 W'),
          wrong(
            '30 W',
            'Somar tensão e resistência não dá potência. Ache a corrente pela lei de Ohm e depois use P = U · i.',
          ),
        ],
      },
    ],
  },
  {
    subject: 'matematica',
    questions: [
      {
        statement: 'Quanto é 15% de 200?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            '15',
            'Esse é o valor da porcentagem, não o resultado. Pense em 15 de cada 100 e aplique a 200.',
          ),
          right('30'),
          wrong(
            '45',
            'Calcule 10% de 200, depois a metade desse valor para os 5%, e some as duas partes.',
          ),
          wrong(
            '185',
            'Esse é o valor de 200 menos 15. A questão pede 15% de 200, não uma subtração.',
          ),
        ],
      },
      {
        statement: 'Qual é o valor de x em 2x + 6 = 14?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'x = 10',
            'Você somou o 6 em vez de subtrair. Passe o 6 para o outro lado com o sinal trocado.',
          ),
          wrong('x = 8', 'Esse é o valor de 2x. Falta um passo para chegar a x.'),
          wrong('x = 3', 'Confira a divisão no último passo, depois de isolar 2x.'),
          right('x = 4'),
        ],
      },
      {
        statement: 'Um triângulo retângulo tem catetos de 6 cm e 8 cm. Quanto mede a hipotenusa?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            '14 cm',
            'Somar os catetos não dá a hipotenusa. Use o teorema de Pitágoras: a² = b² + c².',
          ),
          right('10 cm'),
          wrong(
            '48 cm',
            'Você multiplicou os catetos. Pitágoras soma os quadrados dos catetos e depois tira a raiz.',
          ),
          wrong(
            '12 cm',
            'Confira os quadrados de cada cateto, a soma deles e a raiz quadrada do resultado.',
          ),
        ],
      },
      {
        statement:
          'Qual é a probabilidade de sair um número par ao lançar um dado comum de 6 faces?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            '1/6',
            'Essa é a chance de uma face específica. Conte quantas faces do dado são pares.',
          ),
          wrong(
            '1/3',
            'Liste os números pares de 1 a 6 e divida a quantidade deles pelo total de faces.',
          ),
          right('1/2'),
          wrong('2/3', 'Essa seria a chance de quatro faces. Quantas faces do dado são pares?'),
        ],
      },
      {
        statement:
          'Uma aplicação de R$ 1.000,00 rende 10% ao ano em juros compostos. Quanto haverá depois de 2 anos?',
        difficulty: 'hard',
        alternatives: [
          wrong(
            'R$ 1.200,00',
            'Esse é o resultado em juros simples. Nos compostos, o juro do 2º ano incide sobre o valor já corrigido.',
          ),
          wrong(
            'R$ 1.100,00',
            'Esse é o valor depois de 1 ano só. Aplique os 10% mais uma vez sobre o novo valor.',
          ),
          wrong(
            'R$ 1.020,00',
            'Confira a porcentagem: 10% de R$ 1.000,00 não é R$ 10,00. Refaça a conta de cada ano.',
          ),
          right('R$ 1.210,00'),
        ],
      },
    ],
  },
  {
    subject: 'biologia',
    questions: [
      {
        statement: 'Qual organela faz a fotossíntese nas células vegetais?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'Mitocôndria',
            'A mitocôndria faz a respiração celular, que libera energia. A fotossíntese acontece numa organela verde.',
          ),
          wrong(
            'Ribossomo',
            'Ribossomos produzem proteínas. Procure a organela que tem o pigmento verde que capta a luz.',
          ),
          right('Cloroplasto'),
          wrong(
            'Lisossomo',
            'Lisossomos fazem a digestão dentro da célula. A fotossíntese precisa de uma organela que capte luz.',
          ),
        ],
      },
      {
        statement: 'Qual é a função principal das hemácias?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'Defender o corpo contra infecções',
            'Defesa é papel dos glóbulos brancos. Pense na hemoglobina, a proteína que fica dentro das hemácias.',
          ),
          right('Transportar oxigênio pelo sangue'),
          wrong(
            'Ajudar na coagulação',
            'A coagulação depende das plaquetas. As hemácias carregam hemoglobina: para que ela serve?',
          ),
          wrong(
            'Produzir anticorpos',
            'Anticorpos vêm dos linfócitos, que são glóbulos brancos. As hemácias têm um papel ligado à respiração.',
          ),
        ],
      },
      {
        statement: 'No cruzamento Aa × Aa, qual é a proporção esperada de filhos aa?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            '1/2',
            'Essa é a chance de cada pai passar o alelo a. Para sair aa, os dois precisam passar a ao mesmo tempo.',
          ),
          wrong(
            '3/4',
            'Essa é a proporção de filhos com pelo menos um A, que mostram o traço dominante. A questão pede só os aa.',
          ),
          wrong(
            'Nenhum filho',
            'Os dois pais têm o alelo a, então aa é possível. Monte o quadro de Punnett com as quatro combinações.',
          ),
          right('1/4'),
        ],
      },
      {
        statement: 'Numa cadeia alimentar, quem ocupa o primeiro nível trófico?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            'Os consumidores primários',
            'Consumidores primários comem alguém do nível anterior. Pense em quem faz o próprio alimento.',
          ),
          right('Os produtores, como as plantas'),
          wrong(
            'Os decompositores',
            'Decompositores agem sobre restos de seres de todos os níveis. O primeiro nível recebe a energia do Sol.',
          ),
          wrong(
            'Os predadores do topo',
            'Os predadores do topo ficam no fim da cadeia. Comece por quem captura a energia do Sol.',
          ),
        ],
      },
      {
        statement:
          'Na mitose de uma célula humana com 46 cromossomos, quantos cromossomos tem cada célula-filha?',
        difficulty: 'hard',
        alternatives: [
          wrong(
            '23 cromossomos',
            'Esse é o número dos gametas, que vêm da meiose. A mitose serve para crescimento e reparo: o que ela mantém?',
          ),
          right('46 cromossomos'),
          wrong(
            '92 cromossomos',
            'Esse é o número logo depois da duplicação, antes da divisão. O que acontece com as cópias quando a célula se divide?',
          ),
          wrong(
            '44 cromossomos',
            'Esse é o número de autossomos, sem os cromossomos sexuais. A pergunta é sobre o total.',
          ),
        ],
      },
    ],
  },
  {
    subject: 'portugues',
    questions: [
      {
        statement: 'Qual palavra está escrita corretamente?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'Excessão',
            'Essa grafia mistura a palavra com "excesso". A palavra certa vem de "exceto".',
          ),
          right('Exceção'),
          wrong(
            'Execeção',
            'Há uma sílaba a mais nessa grafia. Separe em sílabas e compare com "exceto".',
          ),
          wrong('Esceção', 'A palavra vem de "exceto", então começa com "ex", não com "es".'),
        ],
      },
      {
        statement: 'Na frase "Os alunos estudaram muito", qual é o sujeito?',
        difficulty: 'easy',
        alternatives: [
          wrong('Estudaram', 'Estudaram é o verbo, a ação. Pergunte ao verbo: quem estudou?'),
          wrong(
            'Muito',
            'Muito indica intensidade, é um advérbio. Pergunte ao verbo quem praticou a ação.',
          ),
          wrong(
            'Estudaram muito',
            'Esse trecho é o predicado, o que se diz do sujeito. Procure quem pratica a ação.',
          ),
          right('Os alunos'),
        ],
      },
      {
        statement: 'Qual frase usa a crase corretamente?',
        difficulty: 'medium',
        alternatives: [
          right('Vou à escola amanhã.'),
          wrong(
            'Ele começou à estudar.',
            'Antes de verbo no infinitivo não há artigo, então não há crase.',
          ),
          wrong(
            'Ela saiu à pé.',
            '"Pé" é palavra masculina, e a crase pede o artigo feminino "a".',
          ),
          wrong(
            'Entreguei o livro à ele.',
            '"Ele" é pronome masculino e não aceita o artigo "a". Sem artigo, sem crase.',
          ),
        ],
      },
      {
        statement: 'Em "Choveu muito, mas o jogo aconteceu", a palavra "mas" indica:',
        difficulty: 'medium',
        alternatives: [
          wrong(
            'Adição',
            'Adição seria somar ideias, como com "e". A segunda parte combina com o que a chuva faria esperar?',
          ),
          wrong(
            'Conclusão',
            'Conclusão viria com "portanto" ou "logo". A segunda parte é consequência da chuva ou vai contra ela?',
          ),
          right('Oposição'),
          wrong(
            'Explicação',
            'Explicação viria com "porque" ou "pois". A segunda parte explica a chuva?',
          ),
        ],
      },
      {
        statement: 'Qual figura de linguagem aparece em "Seus olhos são duas estrelas"?',
        difficulty: 'hard',
        alternatives: [
          wrong(
            'Comparação',
            'Na comparação aparece um conectivo, como "como" ou "feito". Procure um conectivo na frase.',
          ),
          wrong(
            'Hipérbole',
            'Hipérbole é exagero. A frase exagera ou liga uma coisa a outra diretamente?',
          ),
          wrong(
            'Ironia',
            'Ironia diz o contrário do que se pensa. A frase diz o oposto ou faz um elogio direto?',
          ),
          right('Metáfora'),
        ],
      },
    ],
  },
  {
    subject: 'quimica',
    questions: [
      {
        statement: 'Qual é o estado físico da água a 25 °C e pressão normal?',
        difficulty: 'easy',
        alternatives: [
          wrong('Sólido', 'A água congela a 0 °C. Em 25 °C ela está bem acima desse ponto.'),
          right('Líquido'),
          wrong(
            'Gasoso',
            'A água ferve a 100 °C ao nível do mar. Em 25 °C ela ainda não chegou lá.',
          ),
          wrong(
            'Plasma',
            'Plasma exige temperaturas altíssimas, como no Sol. Pense na água de um copo num dia comum.',
          ),
        ],
      },
      {
        statement: 'Qual destes elementos é um gás nobre?',
        difficulty: 'easy',
        alternatives: [
          wrong(
            'Oxigênio',
            'O oxigênio reage com facilidade e forma muitos compostos. Gases nobres ficam na última coluna da tabela.',
          ),
          wrong(
            'Nitrogênio',
            'O nitrogênio forma moléculas N₂ e muitos compostos. Procure na última coluna da tabela periódica.',
          ),
          wrong(
            'Hidrogênio',
            'O hidrogênio fica na primeira coluna e reage bastante. Os gases nobres estão do outro lado da tabela.',
          ),
          right('Hélio'),
        ],
      },
      {
        statement: 'Qual é o tipo de ligação no sal de cozinha (NaCl)?',
        difficulty: 'medium',
        alternatives: [
          wrong(
            'Covalente',
            'Ligação covalente compartilha elétrons, comum entre não metais. O sódio é um metal que perde elétron fácil.',
          ),
          right('Iônica'),
          wrong('Metálica', 'Ligação metálica une metais entre si. O cloro não é metal.'),
          wrong(
            'Ligação de hidrogênio',
            'Essa é uma força entre moléculas, não a ligação dentro do NaCl. Pense em quem perde e quem ganha elétron.',
          ),
        ],
      },
      {
        statement: 'Quantos mols há em 36 g de água? (H₂O = 18 g/mol)',
        difficulty: 'medium',
        alternatives: [
          wrong('1 mol', 'Um mol de água tem 18 g. Compare com a massa do enunciado.'),
          wrong(
            '18 mols',
            'Esse número é a massa molar, não a quantidade de mols. Divida a massa pela massa molar.',
          ),
          right('2 mols'),
          wrong(
            '0,5 mol',
            'Você dividiu a massa molar pela massa. Inverta: massa dividida pela massa molar.',
          ),
        ],
      },
      {
        statement: 'Qual é a concentração de uma solução com 20 g de soluto em 500 mL de solução?',
        difficulty: 'hard',
        alternatives: [
          wrong(
            '10 g/L',
            'Confira a conversão: 500 mL é meio litro. Concentração é massa dividida pelo volume em litros.',
          ),
          wrong('0,04 g/L', 'Você usou o volume em mL. Converta para litros antes de dividir.'),
          wrong('4 g/L', 'Confira as casas decimais na divisão da massa pelo volume em litros.'),
          right('40 g/L'),
        ],
      },
    ],
  },
];
