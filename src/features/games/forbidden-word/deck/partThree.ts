import { ForbiddenCardItem } from '@/src/features/games/forbidden-word/deck/types';

export const extraForbiddenCards: readonly ForbiddenCardItem[] = [
  // Party
  { id: 'fw-p301', categories: ['party'], word: { pt: 'Karaokê', en: 'Karaoke' }, forbidden: { pt: ['Cantar', 'Microfone', 'Música', 'Letra'], en: ['Sing', 'Microphone', 'Music', 'Lyrics'] } },
  { id: 'fw-p302', categories: ['party'], word: { pt: 'Confete', en: 'Confetti' }, forbidden: { pt: ['Papel', 'Colorido', 'Carnaval', 'Jogar'], en: ['Paper', 'Colorful', 'Parade', 'Throw'] } },
  { id: 'fw-p303', categories: ['party'], word: { pt: 'Churrasco', en: 'Barbecue' }, forbidden: { pt: ['Carne', 'Grelha', 'Fogo', 'Carvão'], en: ['Meat', 'Grill', 'Fire', 'Charcoal'] } },
  { id: 'fw-p304', categories: ['party'], word: { pt: 'Amigo Secreto', en: 'Secret Santa' }, forbidden: { pt: ['Presente', 'Sortear', 'Natal', 'Nome'], en: ['Gift', 'Draw', 'Christmas', 'Name'] } },
  { id: 'fw-p305', categories: ['party'], word: { pt: 'Pista de Dança', en: 'Dance Floor' }, forbidden: { pt: ['Dançar', 'Música', 'DJ', 'Luz'], en: ['Dance', 'Music', 'DJ', 'Lights'] } },
  { id: 'fw-p306', categories: ['party'], word: { pt: 'Balão', en: 'Balloon' }, forbidden: { pt: ['Ar', 'Estourar', 'Festa', 'Voar'], en: ['Air', 'Pop', 'Party', 'Float'] } },
  // Daily
  { id: 'fw-d301', categories: ['daily'], word: { pt: 'Despertador', en: 'Alarm Clock' }, forbidden: { pt: ['Acordar', 'Manhã', 'Tocar', 'Soneca'], en: ['Wake', 'Morning', 'Ring', 'Snooze'] } },
  { id: 'fw-d302', categories: ['daily'], word: { pt: 'Elevador', en: 'Elevator' }, forbidden: { pt: ['Subir', 'Descer', 'Prédio', 'Andar'], en: ['Up', 'Down', 'Building', 'Floor'] } },
  { id: 'fw-d303', categories: ['daily'], word: { pt: 'Guarda-chuva', en: 'Umbrella' }, forbidden: { pt: ['Chuva', 'Molhar', 'Abrir', 'Sol'], en: ['Rain', 'Wet', 'Open', 'Sun'] } },
  { id: 'fw-d304', categories: ['daily'], word: { pt: 'Mochila', en: 'Backpack' }, forbidden: { pt: ['Costas', 'Escola', 'Bolsa', 'Carregar'], en: ['Back', 'School', 'Bag', 'Carry'] } },
  { id: 'fw-d305', categories: ['daily'], word: { pt: 'Carregador', en: 'Charger' }, forbidden: { pt: ['Celular', 'Bateria', 'Tomada', 'Fio'], en: ['Phone', 'Battery', 'Outlet', 'Cable'] } },
  { id: 'fw-d306', categories: ['daily'], word: { pt: 'Semáforo', en: 'Traffic Light' }, forbidden: { pt: ['Vermelho', 'Verde', 'Trânsito', 'Parar'], en: ['Red', 'Green', 'Traffic', 'Stop'] } },
  // Pop
  { id: 'fw-pop301', categories: ['pop'], word: { pt: 'Spoiler', en: 'Spoiler' }, forbidden: { pt: ['Final', 'Filme', 'Série', 'Contar'], en: ['Ending', 'Movie', 'Show', 'Tell'] } },
  { id: 'fw-pop302', categories: ['pop'], word: { pt: 'Podcast', en: 'Podcast' }, forbidden: { pt: ['Áudio', 'Ouvir', 'Episódio', 'Conversa'], en: ['Audio', 'Listen', 'Episode', 'Talk'] } },
  { id: 'fw-pop303', categories: ['pop'], word: { pt: 'Meme', en: 'Meme' }, forbidden: { pt: ['Internet', 'Engraçado', 'Imagem', 'Viral'], en: ['Internet', 'Funny', 'Image', 'Viral'] } },
  { id: 'fw-pop304', categories: ['pop'], word: { pt: 'Streaming', en: 'Streaming' }, forbidden: { pt: ['Série', 'Filme', 'Internet', 'Assistir'], en: ['Show', 'Movie', 'Internet', 'Watch'] } },
  { id: 'fw-pop305', categories: ['pop'], word: { pt: 'Videogame', en: 'Video Game' }, forbidden: { pt: ['Jogar', 'Controle', 'Console', 'Tela'], en: ['Play', 'Controller', 'Console', 'Screen'] } },
  { id: 'fw-pop306', categories: ['pop'], word: { pt: 'Oscar', en: 'Oscar' }, forbidden: { pt: ['Filme', 'Prêmio', 'Ator', 'Estátua'], en: ['Movie', 'Award', 'Actor', 'Statue'] } },
  // Food
  { id: 'fw-f301', categories: ['food'], word: { pt: 'Brigadeiro', en: 'Chocolate Truffle' }, forbidden: { pt: ['Chocolate', 'Doce', 'Leite Condensado', 'Festa'], en: ['Chocolate', 'Sweet', 'Condensed Milk', 'Party'] } },
  { id: 'fw-f302', categories: ['food'], word: { pt: 'Pipoca', en: 'Popcorn' }, forbidden: { pt: ['Milho', 'Cinema', 'Sal', 'Manteiga'], en: ['Corn', 'Cinema', 'Salt', 'Butter'] } },
  { id: 'fw-f303', categories: ['food'], word: { pt: 'Sorvete', en: 'Ice Cream' }, forbidden: { pt: ['Gelado', 'Casquinha', 'Calor', 'Sabor'], en: ['Cold', 'Cone', 'Summer', 'Flavor'] } },
  { id: 'fw-f304', categories: ['food'], word: { pt: 'Açaí', en: 'Acai Bowl' }, forbidden: { pt: ['Roxo', 'Gelado', 'Granola', 'Fruta'], en: ['Purple', 'Cold', 'Granola', 'Fruit'] } },
  { id: 'fw-f305', categories: ['food'], word: { pt: 'Sushi', en: 'Sushi' }, forbidden: { pt: ['Peixe', 'Arroz', 'Japão', 'Hashi'], en: ['Fish', 'Rice', 'Japan', 'Chopsticks'] } },
  { id: 'fw-f306', categories: ['food'], word: { pt: 'Pão de Queijo', en: 'Cheese Bread' }, forbidden: { pt: ['Minas', 'Quente', 'Polvilho', 'Forno'], en: ['Warm', 'Cheese', 'Bake', 'Ball'] } },
];
