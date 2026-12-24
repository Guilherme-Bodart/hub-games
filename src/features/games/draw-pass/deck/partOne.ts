import { Locale } from '@/src/i18n';

export type DrawCategoryTag = 'animals' | 'chaos' | 'party' | 'daily';
export type DrawCategoryId = 'all' | DrawCategoryTag;

export type DrawPromptItem = {
  id: string;
  categories: DrawCategoryTag[];
  text: Record<Locale, string>;
};

export const DRAW_CATEGORIES: Array<{
  id: DrawCategoryId;
  label: Record<Locale, string>;
}> = [
  { id: 'all', label: { pt: 'Todas', en: 'All' } },
  { id: 'animals', label: { pt: 'Animais', en: 'Animals' } },
  { id: 'chaos', label: { pt: 'Caos', en: 'Chaos' } },
  { id: 'party', label: { pt: 'Festa', en: 'Party' } },
  { id: 'daily', label: { pt: 'Cotidiano', en: 'Daily' } },
];

export const animalsPrompts: readonly DrawPromptItem[] = [
  { id: 'dp-a1', categories: ['animals', 'chaos'], text: { pt: 'Um jacaré levantando peso na academia', en: 'An alligator lifting weights at the gym' } },
  { id: 'dp-a2', categories: ['animals', 'party'], text: { pt: 'Um pinguim de óculos escuros tocando bateria', en: 'A penguin wearing sunglasses playing drums' } },
  { id: 'dp-a3', categories: ['animals', 'daily'], text: { pt: 'Um cachorro dirigindo um ônibus lotado', en: 'A dog driving a crowded bus' } },
  { id: 'dp-a4', categories: ['animals', 'chaos'], text: { pt: 'Um polvo trabalhando de garçom com 8 bandejas', en: 'An octopus waiter carrying 8 trays' } },
  { id: 'dp-a5', categories: ['animals', 'chaos'], text: { pt: 'Uma girafa tomando banho de chuveiro', en: 'A giraffe taking a shower' } },
  { id: 'dp-a6', categories: ['animals', 'daily'], text: { pt: 'Um gato gigante dormindo em cima de um prédio', en: 'A giant cat sleeping on a building' } },
  { id: 'dp-a7', categories: ['animals', 'daily'], text: { pt: 'Um pato fazendo compras no supermercado', en: 'A duck shopping at the supermarket' } },
  { id: 'dp-a8', categories: ['animals', 'party'], text: { pt: 'Uma capivara relaxando numa banheira de espuma', en: 'A capybara chilling in a bubble bath' } },
  { id: 'dp-a9', categories: ['animals', 'chaos'], text: { pt: 'Um tubarão andando de bicicleta na ciclovia', en: 'A shark riding a bicycle on a bike lane' } },
  { id: 'dp-a10', categories: ['animals', 'daily'], text: { pt: 'Uma coruja trabalhando no turno da noite no caixa', en: 'An owl working the night shift as a cashier' } },
  { id: 'dp-a11', categories: ['animals', 'party'], text: { pt: 'Um flamingo dançando funk na pista', en: 'A flamingo dancing on the dance floor' } },
  { id: 'dp-a12', categories: ['animals', 'daily'], text: { pt: 'Um urso panda cozinhando macarrão', en: 'A panda cooking spaghetti' } },
  { id: 'dp-a13', categories: ['animals', 'chaos'], text: { pt: 'Uma tartaruga pilotando um carro de corrida', en: 'A turtle driving a race car' } },
  { id: 'dp-a14', categories: ['animals', 'daily'], text: { pt: 'Um elefante tentando entrar num elevador cheio', en: 'An elephant squeezing into a full elevator' } },
  { id: 'dp-a15', categories: ['animals', 'party'], text: { pt: 'Um macaquinho tirando selfie com turistas', en: 'A monkey taking a selfie with tourists' } },
  { id: 'dp-a16', categories: ['animals', 'chaos'], text: { pt: 'Uma lhama de cachecol esquiando na neve', en: 'A llama wearing a scarf skiing in snow' } },
  { id: 'dp-a17', categories: ['animals', 'daily'], text: { pt: 'Um sapo de guarda-chuva esperando o ônibus', en: 'A frog with an umbrella waiting for the bus' } },
  { id: 'dp-a18', categories: ['animals', 'chaos'], text: { pt: 'Um polvo jogando xadrez consigo mesmo', en: 'An octopus playing chess with itself' } },
  { id: 'dp-a19', categories: ['animals', 'party'], text: { pt: 'Um leão soprando uma língua de sogra', en: 'A lion blowing a party horn' } },
  { id: 'dp-a20', categories: ['animals', 'daily'], text: { pt: 'Um cachorro quente correndo de um poodle', en: 'A dachshund running away from a poodle' } },
];

export const chaosPrompts: readonly DrawPromptItem[] = [
  { id: 'dp-c1', categories: ['chaos', 'daily'], text: { pt: 'Um alienígena tentando fritar um ovo', en: 'An alien trying to fry an egg' } },
  { id: 'dp-c2', categories: ['chaos', 'party'], text: { pt: 'Um dinossauro soprando velinha de aniversário', en: 'A T-Rex blowing out birthday candles' } },
  { id: 'dp-c3', categories: ['chaos'], text: { pt: 'Um robô chorando porque derrubou o sorvete', en: 'A robot crying after dropping ice cream' } },
  { id: 'dp-c4', categories: ['chaos', 'daily'], text: { pt: 'Um fantasma tentando passar roupa', en: 'A ghost trying to iron clothes' } },
  { id: 'dp-c5', categories: ['chaos'], text: { pt: 'Uma pizza fugindo de um garfo gigante', en: 'A pizza running from a giant fork' } },
  { id: 'dp-c6', categories: ['chaos', 'party'], text: { pt: 'Um vampiro com medo do próprio espelho', en: 'A vampire scared of its own mirror' } },
  { id: 'dp-c7', categories: ['chaos'], text: { pt: 'Um zumbi fazendo aula de yoga', en: 'A zombie taking a yoga class' } },
  { id: 'dp-c8', categories: ['chaos', 'daily'], text: { pt: 'Um meteoro caindo dentro de uma xícara de café', en: 'A meteor falling into a coffee mug' } },
  { id: 'dp-c9', categories: ['chaos'], text: { pt: 'Uma cadeira sentada em uma pessoa', en: 'A chair sitting on a person' } },
  { id: 'dp-c10', categories: ['chaos', 'party'], text: { pt: 'Um mago que errou o feitiço e virou pato', en: 'A wizard who accidentally turned into a duck' } },
  { id: 'dp-c11', categories: ['chaos'], text: { pt: 'Um astronauta passeando com um peixe na coleira', en: 'An astronaut walking a fish on a leash' } },
  { id: 'dp-c12', categories: ['chaos', 'daily'], text: { pt: 'Um despertador correndo do dono com sono', en: 'An alarm clock running from a sleepy owner' } },
  { id: 'dp-c13', categories: ['chaos'], text: { pt: 'Um dragão usando secador de cabelo', en: 'A dragon using a hair dryer' } },
  { id: 'dp-c14', categories: ['chaos', 'party'], text: { pt: 'Uma sereia tentando andar de patins', en: 'A mermaid trying to roller-skate' } },
  { id: 'dp-c15', categories: ['chaos'], text: { pt: 'Um ninja tropeçando num patinho de borracha', en: 'A ninja tripping over a rubber duck' } },
  { id: 'dp-c16', categories: ['chaos', 'daily'], text: { pt: 'Uma geladeira andando na esteira da academia', en: 'A fridge running on a treadmill' } },
  { id: 'dp-c17', categories: ['chaos'], text: { pt: 'Um pirata usando uma colher como espada', en: 'A pirate using a spoon as a sword' } },
  { id: 'dp-c18', categories: ['chaos', 'party'], text: { pt: 'Um monstro fofo enfeitado de pisca-pisca', en: 'A cute monster wrapped in fairy lights' } },
  { id: 'dp-c19', categories: ['chaos'], text: { pt: 'Um vulcão cuspindo marshmallows', en: 'A volcano erupting marshmallows' } },
  { id: 'dp-c20', categories: ['chaos', 'daily'], text: { pt: 'Um ET perdido olhando o mapa ao contrário', en: 'A lost alien reading a map upside down' } },
];
