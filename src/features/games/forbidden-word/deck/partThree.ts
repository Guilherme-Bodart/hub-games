import { ForbiddenCardItem } from '@/src/features/games/forbidden-word/deck/types';

export const extraForbiddenCards: readonly ForbiddenCardItem[] = [
  // Party
  { id: 'fw-p301', categories: ['party'], word: { pt: 'Pinhata', en: 'Pinata' }, forbidden: { pt: ['Doces', 'Bater', 'Quebrar', 'Festa'], en: ['Candy', 'Hit', 'Break', 'Party'] } },
  { id: 'fw-p302', categories: ['party'], word: { pt: 'Open Bar', en: 'Open Bar' }, forbidden: { pt: ['Bebida', 'Grátis', 'Festa', 'Liberado'], en: ['Drinks', 'Free', 'Party', 'Unlimited'] } },
  { id: 'fw-p303', categories: ['party'], word: { pt: 'Serpentina', en: 'Streamer' }, forbidden: { pt: ['Papel', 'Rolo', 'Carnaval', 'Jogar'], en: ['Paper', 'Roll', 'Carnival', 'Throw'] } },
  { id: 'fw-p304', categories: ['party'], word: { pt: 'Amigo Secreto', en: 'Secret Santa' }, forbidden: { pt: ['Presente', 'Sortear', 'Natal', 'Nome'], en: ['Gift', 'Draw', 'Christmas', 'Name'] } },
  { id: 'fw-p305', categories: ['party'], word: { pt: 'Pista de Dança', en: 'Dance Floor' }, forbidden: { pt: ['Dançar', 'Música', 'DJ', 'Luz'], en: ['Dance', 'Music', 'DJ', 'Lights'] } },
  { id: 'fw-p306', categories: ['party'], word: { pt: 'Balão', en: 'Balloon' }, forbidden: { pt: ['Ar', 'Estourar', 'Festa', 'Voar'], en: ['Air', 'Pop', 'Party', 'Float'] } },
  // Daily
  { id: 'fw-d301', categories: ['daily'], word: { pt: 'Chaveiro', en: 'Keychain' }, forbidden: { pt: ['Chave', 'Porta', 'Bolso', 'Argola'], en: ['Key', 'Door', 'Pocket', 'Ring'] } },
  { id: 'fw-d302', categories: ['daily'], word: { pt: 'Escada Rolante', en: 'Escalator' }, forbidden: { pt: ['Shopping', 'Subir', 'Degrau', 'Elétrica'], en: ['Mall', 'Up', 'Step', 'Electric'] } },
  { id: 'fw-d303', categories: ['daily'], word: { pt: 'Lixeira', en: 'Trash Can' }, forbidden: { pt: ['Lixo', 'Saco', 'Descartar', 'Tampa'], en: ['Garbage', 'Bag', 'Throw', 'Lid'] } },
  { id: 'fw-d304', categories: ['daily'], word: { pt: 'Toalha', en: 'Towel' }, forbidden: { pt: ['Banho', 'Secar', 'Água', 'Pano'], en: ['Shower', 'Dry', 'Water', 'Cloth'] } },
  { id: 'fw-d305', categories: ['daily'], word: { pt: 'Cabide', en: 'Hanger' }, forbidden: { pt: ['Roupa', 'Pendurar', 'Armário', 'Camisa'], en: ['Clothes', 'Hang', 'Closet', 'Shirt'] } },
  { id: 'fw-d306', categories: ['daily'], word: { pt: 'Carteira', en: 'Wallet' }, forbidden: { pt: ['Dinheiro', 'Cartão', 'Bolso', 'Documento'], en: ['Money', 'Card', 'Pocket', 'ID'] } },
  // Pop
  { id: 'fw-pop301', categories: ['pop'], word: { pt: 'Trailer', en: 'Trailer' }, forbidden: { pt: ['Filme', 'Prévia', 'Cinema', 'Cena'], en: ['Movie', 'Preview', 'Cinema', 'Scene'] } },
  { id: 'fw-pop302', categories: ['pop'], word: { pt: 'Paparazzi', en: 'Paparazzi' }, forbidden: { pt: ['Foto', 'Famoso', 'Câmera', 'Perseguir'], en: ['Photo', 'Celebrity', 'Camera', 'Chase'] } },
  { id: 'fw-pop303', categories: ['pop'], word: { pt: 'Influenciador', en: 'Influencer' }, forbidden: { pt: ['Seguidor', 'Internet', 'Post', 'Famoso'], en: ['Follower', 'Internet', 'Post', 'Famous'] } },
  { id: 'fw-pop304', categories: ['pop'], word: { pt: 'Streaming', en: 'Streaming' }, forbidden: { pt: ['Série', 'Filme', 'Internet', 'Assistir'], en: ['Show', 'Movie', 'Internet', 'Watch'] } },
  { id: 'fw-pop305', categories: ['pop'], word: { pt: 'Blockbuster', en: 'Blockbuster' }, forbidden: { pt: ['Filme', 'Bilheteria', 'Sucesso', 'Cinema'], en: ['Movie', 'Box Office', 'Hit', 'Cinema'] } },
  { id: 'fw-pop306', categories: ['pop'], word: { pt: 'Autógrafo', en: 'Autograph' }, forbidden: { pt: ['Assinatura', 'Fã', 'Famoso', 'Caneta'], en: ['Signature', 'Fan', 'Famous', 'Pen'] } },
  // Food
  { id: 'fw-f301', categories: ['food'], word: { pt: 'Tapioca', en: 'Tapioca' }, forbidden: { pt: ['Goma', 'Frigideira', 'Recheio', 'Nordeste'], en: ['Cassava', 'Pan', 'Filling', 'Brazil'] } },
  { id: 'fw-f302', categories: ['food'], word: { pt: 'Guacamole', en: 'Guacamole' }, forbidden: { pt: ['Abacate', 'México', 'Nacho', 'Limão'], en: ['Avocado', 'Mexico', 'Nacho', 'Lime'] } },
  { id: 'fw-f303', categories: ['food'], word: { pt: 'Paçoca', en: 'Peanut Candy' }, forbidden: { pt: ['Amendoim', 'Festa Junina', 'Doce', 'Esfarelar'], en: ['Peanut', 'Sweet', 'Crumbly', 'Sugar'] } },
  { id: 'fw-f304', categories: ['food'], word: { pt: 'Cuscuz', en: 'Couscous' }, forbidden: { pt: ['Milho', 'Vapor', 'Flocão', 'Manteiga'], en: ['Corn', 'Steam', 'Grain', 'Butter'] } },
  { id: 'fw-f305', categories: ['food'], word: { pt: 'Strogonoff', en: 'Stroganoff' }, forbidden: { pt: ['Creme de Leite', 'Batata Palha', 'Frango', 'Arroz'], en: ['Cream', 'Sauce', 'Chicken', 'Rice'] } },
  { id: 'fw-f306', categories: ['food'], word: { pt: 'Bolo de Cenoura', en: 'Carrot Cake' }, forbidden: { pt: ['Cobertura', 'Chocolate', 'Laranja', 'Forno'], en: ['Frosting', 'Chocolate', 'Orange', 'Bake'] } },
];
