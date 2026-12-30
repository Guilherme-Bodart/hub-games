import { StoryCardItem } from '@/src/features/games/historinhas/deck/types';

export const extraStories: readonly StoryCardItem[] = [
  // Mystery
  {
    id: 'hs-m301',
    category: 'mystery',
    title: { pt: 'A Carta Selada', en: 'The Sealed Letter' },
    riddle: {
      pt: 'Uma mulher recebeu uma carta de um advogado, leu apenas a primeira linha e sorriu aliviada. Mesmo assim, jogou a carta fora sem ler o resto. Por quê?',
      en: 'A woman received a letter from a lawyer, read only the first line, smiled with relief, and threw the rest away unread. Why?',
    },
    solution: {
      pt: 'Era um aviso de cobrança antiga cujo texto começava com "Desconsidere este aviso caso já tenha pago" — e ela tinha pago na véspera.',
      en: 'It was a bill reminder that opened with "Please disregard if already paid," and she had paid the day before.',
    },
  },
  {
    id: 'hs-m302',
    category: 'mystery',
    title: { pt: 'O Relógio de Bolso', en: 'The Pocket Watch' },
    riddle: {
      pt: 'Um viajante afirmou ter atravessado três países em uma única tarde, sem avião, trem rápido nem carro. A polícia confirmou que era verdade. Como?',
      en: 'A traveler claimed to have crossed three countries in a single afternoon with no plane, train, or car. Police confirmed it was true. How?',
    },
    solution: {
      pt: 'Ele caminhou ao redor de um marco de tríplice fronteira, onde os três países se encontram em um único ponto.',
      en: 'He walked in a circle around a tripoint monument where three borders meet at one spot.',
    },
  },
  {
    id: 'hs-m303',
    category: 'mystery',
    title: { pt: 'O Corte Grátis', en: 'The Free Haircut' },
    riddle: {
      pt: 'Um homem entrou em uma barbearia, disse que precisava de um corte rápido e saiu sem pagar. O barbeiro sorriu e não chamou ninguém. Por quê?',
      en: 'A man walked into a barbershop, got a quick haircut, and walked out without paying. The barber just smiled. Why?',
    },
    solution: {
      pt: 'Ele não era cliente — era o próprio barbeiro chegando para trabalhar.',
      en: 'He was not a customer — he was the barber arriving for work.',
    },
  },
  // Funny
  {
    id: 'hs-f301',
    category: 'funny',
    title: { pt: 'O Fotógrafo Preso', en: 'The Arrested Photographer' },
    riddle: {
      pt: 'Uma mulher atirou no marido, depois o segurou debaixo da água por 5 minutos e finalmente o pendurou. Dez minutos depois, jantaram juntos. Como?',
      en: 'A woman shot her husband, held him underwater for 5 minutes, then hung him. Ten minutes later they had dinner together. How?',
    },
    solution: {
      pt: 'Ela é fotógrafa: tirou uma foto dele, revelou no líquido e pendurou para secar.',
      en: 'She is a photographer: she took his photo, developed it in liquid, and hung it to dry.',
    },
  },
  {
    id: 'hs-f302',
    category: 'funny',
    title: { pt: 'A Conta do Restaurante', en: 'The Restaurant Bill' },
    riddle: {
      pt: 'Cinco amigos almoçaram juntos em um restaurante caro. Na hora de pagar, nenhum deles abriu a carteira e o dono ainda agradeceu pela visita. Por quê?',
      en: 'Five friends ate a huge meal at a fancy restaurant. None of them opened a wallet, yet the owner happily thanked them on the way out. Why?',
    },
    solution: {
      pt: 'Era um jantar de pré-inauguração exclusivo para convidados — a casa não cobrava nada.',
      en: 'It was a private pre-opening tasting hosted for invited guests, completely free of charge.',
    },
  },
  {
    id: 'hs-f303',
    category: 'funny',
    title: { pt: 'Dois Aniversários', en: 'Two Birthdays' },
    riddle: {
      pt: 'Ontem eu tinha 20 anos e no ano que vem farei 23. Em que dia estou falando isso?',
      en: 'Yesterday I was 20, and next year I will turn 23. What day is today?',
    },
    solution: {
      pt: 'Hoje é 1º de janeiro e meu aniversário é em 31 de dezembro.',
      en: 'Today is January 1st, and my birthday is December 31st.',
    },
  },
  // Daily
  {
    id: 'hs-d301',
    category: 'daily',
    title: { pt: 'O Carro Preto', en: 'The Black Car' },
    riddle: {
      pt: 'Um carro preto estava sem os faróis acesos em uma rua sem iluminação nenhuma. Mesmo assim, o motorista desviou facilmente de um cachorro preto. Como?',
      en: 'A black car had its headlights off on an unlit street, yet the driver easily spotted and avoided a black dog. How?',
    },
    solution: {
      pt: 'Era de dia.',
      en: 'It was broad daylight.',
    },
  },
  {
    id: 'hs-d302',
    category: 'daily',
    title: { pt: 'O Café Seco', en: 'The Dry Ring' },
    riddle: {
      pt: 'Um homem deixou cair o anel de ouro dentro de uma xícara cheia de café. Ele pegou o anel de volta e o anel saiu completamente seco. Por quê?',
      en: 'A man dropped his gold ring into a cup filled with coffee. He pulled it right back out completely dry. How?',
    },
    solution: {
      pt: 'Era pó de café, ainda sem água.',
      en: 'It was dry coffee grounds, before adding water.',
    },
  },
  {
    id: 'hs-d303',
    category: 'daily',
    title: { pt: 'O Relógio de Cozinha', en: 'The Kitchen Clock' },
    riddle: {
      pt: 'Uma dona de casa disse que seu relógio de parede estava sempre certo duas vezes por dia, mesmo sem pilha há três anos. Como?',
      en: 'A homeowner proudly claimed her wall clock was perfectly right twice every day, even though it had no batteries for years. How?',
    },
    solution: {
      pt: 'Um relógio parado mostra a hora exata duas vezes a cada 24 horas.',
      en: 'A stopped analog clock shows the exact right time twice every 24 hours.',
    },
  },
  // Spooky
  {
    id: 'hs-s301',
    category: 'spooky',
    title: { pt: 'A Casa Sem Energia', en: 'The Powerless House' },
    riddle: {
      pt: 'Durante um apagão no bairro inteiro, um vizinho ouviu um barulho vindo da casa ao lado e viu a tela de um aparelho acesa mesmo sem luz na rua. Ficou assustado até perceber o motivo.',
      en: 'During a total neighborhood blackout, a man got chills seeing a glowing window across the street. Minutes later he laughed. Why?',
    },
    solution: {
      pt: 'O vizinho tinha um notebook carregado na bateria — ou um celular iluminando o quarto.',
      en: 'His neighbor was simply watching a movie on a charged tablet or laptop battery.',
    },
  },
  {
    id: 'hs-s302',
    category: 'spooky',
    title: { pt: 'A Música no Quarto', en: 'The Stopped Music' },
    riddle: {
      pt: 'A música parou de repente e uma jovem caiu no chão. Todos que estavam olhando ficaram em silêncio absoluto. O que aconteceu?',
      en: 'The music suddenly stopped and a young woman fell to the floor while everyone gasped. What happened?',
    },
    solution: {
      pt: 'Ela era uma equilibrista vendada em um circo: a música avisava quando tinha chegado ao fim da corda.',
      en: 'She was a blindfolded tightrope walker; the music cue told her when she had reached the end.',
    },
  },
  {
    id: 'hs-s303',
    category: 'spooky',
    title: { pt: 'Pegadas na Neve', en: 'Footprints in the Snow' },
    riddle: {
      pt: 'Um vigia noturno olha pela janela e vê apenas um par de pegadas entrando na cabana abandonada e nenhuma saindo. Ele tranca a porta na mesma hora. Por quê?',
      en: 'A night watchman sees one set of footprints leading into an empty cabin and none leading out. He locks the door immediately. Why?',
    },
    solution: {
      pt: 'As pegadas eram de alguém andando de costas para fingir que saiu — na verdade essa pessoa ainda estava lá dentro.',
      en: 'The tracks were left by someone walking backward so it looked like they had left, meaning they were still inside.',
    },
  },
];
