import { StoryCardItem } from '@/src/features/games/historinhas/deck/types';

export const extraStories: readonly StoryCardItem[] = [
  // Mystery
  {
    id: 'hs-m301',
    category: 'mystery',
    title: { pt: 'O Elevador do 10º Andar', en: 'The 10th Floor Elevator' },
    riddle: {
      pt: 'Um homem mora no 10º andar. Todo dia desce de elevador até o térreo, mas na volta só vai até o 7º e sobe o resto de escada — menos quando chove. Por quê?',
      en: 'A man lives on the 10th floor. Every day he takes the elevator down, but going up he stops at the 7th and takes the stairs—except on rainy days. Why?',
    },
    solution: {
      pt: 'Ele é muito baixo e só alcança o botão do 7º andar. Quando chove, usa o guarda-chuva para apertar o botão do 10º.',
      en: 'He is very short and can only reach the 7th floor button. When it rains, he uses his umbrella to press 10.',
    },
  },
  {
    id: 'hs-m302',
    category: 'mystery',
    title: { pt: 'Água no Chão', en: 'Water on the Floor' },
    riddle: {
      pt: 'Um detetive entra em uma sala trancada e encontra cacos de vidro e uma poça de água no chão. Pedro e Clara estavam mortos ali dentro. O que aconteceu?',
      en: 'A detective enters a locked room and finds broken glass and a puddle of water. Romeo and Juliet lie dead inside. What happened?',
    },
    solution: {
      pt: 'Pedro e Clara eram dois peixes. O vento abriu a janela e derrubou o aquário no chão.',
      en: 'Romeo and Juliet were fish. The wind knocked their fishbowl off the table.',
    },
  },
  {
    id: 'hs-m303',
    category: 'mystery',
    title: { pt: 'O Relógio Parado', en: 'The Stopped Watch' },
    riddle: {
      pt: 'Um homem entrou em uma barbearia, disse que precisava de um corte rápido e saiu sem pagar. O barbeiro sorriu e não chamou ninguém. Por quê?',
      en: 'A man walked into a barbershop, got a quick haircut, and walked out without paying. The barber just smiled. Why?',
    },
    solution: {
      pt: 'O homem era o próprio barbeiro ou pagou adiantado em um pacote mensal.',
      en: 'He had a prepaid monthly haircut pass — or he was a regular who already paid ahead.',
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
    title: { pt: 'O Homem no Restaurante', en: 'The Soup Surprise' },
    riddle: {
      pt: 'Um cliente reclamou que havia uma mosca na sopa. O garçom trocou o prato na mesma hora, e mesmo assim o cliente percebeu que era a mesma sopa. Como?',
      en: 'A diner complained about a fly in his soup. The waiter returned with a bowl right away, yet the diner knew it was the same soup. How?',
    },
    solution: {
      pt: 'Antes de devolver o prato, o cliente tinha colocado bastante sal na sopa.',
      en: 'He had heavily salted his soup before sending it back.',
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
    title: { pt: 'A Casa sem Janelas', en: 'The Windowless Drive' },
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
    title: { pt: 'A Pontuação Errada', en: 'The Silent Phone' },
    riddle: {
      pt: 'Um homem sai de casa sem guarda-chuva, sem chapéu e sem capa de chuva durante uma tempestade forte. Todos os fios de cabelo dele ficam secos. Como?',
      en: 'A man walks through a heavy storm with no umbrella, hat, or coat, yet not a single hair on his head gets wet. How?',
    },
    solution: {
      pt: 'Ele é careca.',
      en: 'He is bald.',
    },
  },
  // Spooky
  {
    id: 'hs-s301',
    category: 'spooky',
    title: { pt: 'A Luz do Farol', en: 'The Lighthouse Keeper' },
    riddle: {
      pt: 'Um homem acordou, percebeu que tinha esquecido de acender uma luz na noite anterior e entrou em pânico ao ler o jornal. Por quê?',
      en: 'A man woke up, realized he forgot to turn a light on the night before, and panicked when reading the news. Why?',
    },
    solution: {
      pt: 'Ele era o faroleiro de uma ilha, e um navio naufragou sem a luz do farol.',
      en: 'He was a lighthouse keeper, and a ship crashed because the beacon was off.',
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
