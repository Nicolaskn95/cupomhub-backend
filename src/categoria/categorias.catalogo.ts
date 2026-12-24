/**
 * Fonte única das categorias de produto e das regras que as identificam.
 *
 * O seed, a lista de compras, o fallback do Qwen e o frontend (via API) usam
 * estes dados. O microsserviço `categorizador-produtos` ainda mantém regras
 * próprias em Python.
 */

export interface CategoriaCatalogo {
  codigo: string
  nome: string
  descricao: string
  icone: string
  cor: string
  emoji: string
  /** Posição no trajeto padrão, usada quando o mercado não tem roteiro próprio. */
  ordemPadrao: number
}

/** Usada quando nenhuma regra reconhece o produto. */
export const CODIGO_CATEGORIA_FALLBACK = 'MERCEARIA_SECA'

export const CATEGORIAS_CATALOGO: CategoriaCatalogo[] = [
  {
    codigo: 'HORTIFRUTI_FRUTAS',
    nome: 'Frutas',
    descricao: 'Frutas frescas e in natura',
    icone: 'Apple',
    cor: '#eab308',
    emoji: '🍎',
    ordemPadrao: 1,
  },
  {
    codigo: 'HORTIFRUTI_VERDURAS_E_LEGUMES',
    nome: 'Verduras e Legumes',
    descricao: 'Hortaliças, folhas e legumes frescos',
    icone: 'leafy-green',
    cor: '#22c55e',
    emoji: '🥬',
    ordemPadrao: 2,
  },
  {
    codigo: 'ACOUGUE_E_PEIXARIA',
    nome: 'Açougue e Peixaria',
    descricao: 'Carnes bovinas, suínas, aves, peixes e frutos do mar',
    icone: 'Beef',
    cor: '#dc2626',
    emoji: '🥩',
    ordemPadrao: 3,
  },
  {
    codigo: 'LATICINIOS_E_OVOS',
    nome: 'Laticínios e Ovos',
    descricao: 'Leite, queijos, iogurtes e ovos',
    icone: 'Milk',
    cor: '#0284c7',
    emoji: '🧀',
    ordemPadrao: 4,
  },
  {
    codigo: 'PADARIA_E_CONFEITARIA',
    nome: 'Padaria e Confeitaria',
    descricao: 'Pães, bolos, tortas e salgados',
    icone: 'Croissant',
    cor: '#92400e',
    emoji: '🥐',
    ordemPadrao: 5,
  },
  {
    codigo: 'MERCEARIA_SECA',
    nome: 'Mercearia Seca',
    descricao: 'Arroz, feijão, massas, óleos e grãos',
    icone: 'Package',
    cor: '#6d28d9',
    emoji: '🛒',
    ordemPadrao: 6,
  },
  {
    codigo: 'CONGELADOS',
    nome: 'Congelados',
    descricao: 'Pratos prontos, sorvetes e vegetais congelados',
    icone: 'Snowflake',
    cor: '#3b82f6',
    emoji: '❄️',
    ordemPadrao: 7,
  },
  {
    codigo: 'BEBIDAS',
    nome: 'Bebidas',
    descricao: 'Sucos, refrigerantes, águas e bebidas alcoólicas',
    icone: 'Wine',
    cor: '#db2777',
    emoji: '🥤',
    ordemPadrao: 8,
  },
  {
    codigo: 'LIMPEZA',
    nome: 'Limpeza',
    descricao: 'Detergentes, desinfetantes e sabão em pó',
    icone: 'SprayCan',
    cor: '#06b6d4',
    emoji: '🧼',
    ordemPadrao: 9,
  },
  {
    codigo: 'HIGIENE_E_BELEZA',
    nome: 'Higiene e Beleza',
    descricao: 'Shampoo, sabonete, creme dental e cosméticos',
    icone: 'Sparkles',
    cor: '#f472b6',
    emoji: '✨',
    ordemPadrao: 10,
  },
  {
    codigo: 'PET_SHOP',
    nome: 'Pet Shop',
    descricao: 'Rações e itens para animais de estimação',
    icone: 'PawPrint',
    cor: '#f97316',
    emoji: '🐾',
    ordemPadrao: 11,
  },
  {
    codigo: 'UTILIDADES_DOMESTICAS',
    nome: 'Utilidades Domésticas',
    descricao: 'Utensílios de cozinha, lâmpadas e bazar',
    icone: 'Lamp',
    cor: '#475569',
    emoji: '🏠',
    ordemPadrao: 12,
  },
]

/**
 * Avaliadas em ordem: a primeira que casar vence. Esperam texto sem acentos.
 */
export const REGRAS_CATEGORIAS: Array<[string, RegExp]> = [
  [
    'LIMPEZA',
    /\b(detergente\w*|det\b|desinfetante\w*|des\b|lysoform|sabao|amaciante\w*|agua sanitaria|alvejante\w*|cloro|esponja\w*|scotch brite|bombril|ype|veja|limpador\w*|desengordurante\w*|multiuso|vassoura\w*|rodo\w*|saco\w* lixo|lustra|lixivia|inseticida\w*|guardanapo\w*|guard\b|papel toalha|toalha papel|lava roupas|lav r\b|omo|tixan|ariel|comfort|downy|brilhante)\b/i,
  ],
  [
    'HIGIENE_E_BELEZA',
    /\b(shampoo\w*|xampu\w*|shamp\b|condicionador\w*|cond\b|sabonete\w*|sab l\b|sab emb\b|sab\b|creme dental|pasta\w* dente\w*|escova\w* dente\w*|desodorante\w*|desod\b|absorvente\w*|cotonete\w*|hidratante\w*|perfume\w*|fio dental|papel higienico|fralda\w*|protetor solar|esmalte\w*|acetona|algodao|enxaguante|listerine|colgate|oral b|rexona|dove|nivea)\b/i,
  ],
  [
    'PET_SHOP',
    /\b(racao|racoes|petisco\w*|pet\b|pedigree|whiskas|golden|premier|areia\w* gato\w*|coleira\w*|cachorro\w*|caes|canin\w*|felin\w*|sach[eê]\w* gato|sach[eê]\w* cao)\b/i,
  ],
  [
    'UTILIDADES_DOMESTICAS',
    /\b(lampada\w*|pilha\w*|panela\w*|copo\w*|prato\w*|talher\w*|bateria\w*|utensilio\w*|bazar|filtro\w* de papel|filtro\w* papel|filtro\w* cafe|papel aluminio|filme pvc|plastico filme|fosforo\w*|isqueiro\w*|vela\w*|prendedor\w*|tupperware|pote\w* plastico)\b/i,
  ],
  [
    'PADARIA_E_CONFEITARIA',
    /\b(pao|paes|biscoito\w*|bisc\b|bolacha\w*|rosquinha\w*|rosq\b|bolo\w*|torta\w*|croissant\w*|baguete\w*|salgado\w*|coxinha\w*|empada\w*|pastel|pasteis|torrada\w*|panetone\w*|confeitaria|padaria|bisnaguinha\w*|sonho\w*|brioche\w*)\b/i,
  ],
  [
    'CONGELADOS',
    /\b(congelad\w*|cong\b|sorvete\w*|pizza\w*|lasanha\w*|nugget\w*|hamburguer\w*|steak\w*|batata cong\w*|polpa\w* de fruta\w*|acai|gelo|pao de queijo cong\w*)\b/i,
  ],
  [
    'BEBIDAS',
    /\b(refrigerante\w*|refr\b|refri\b|ref\b|schweppes|coca|coca-cola|pepsi|guarana\w*|fanta|sprite|suco\w*|nectar|cerveja\w*|chopp|vinho\w*|vodka|whisky|gin|energetico\w*|energ\b|baly|red bull|monster|tonica|cha\w*|ice|gatorade|h2oh|agua\w*(?! sanitaria)|espumante\w*|cachaca|aguardente|isotonic\w*)\b/i,
  ],
  [
    'LATICINIOS_E_OVOS',
    /\b(leite\w*|queijo\w*|qjo\b|mussarela|mucarela|parmesao|iogurte\w*|requeijao|req\b|manteiga|margarina|ovo\w*|nata|creme de leite|leite condensado|coalhada|ricota|gorgonzola|provolone|catupiry|chantilly|yakult|leite fermentado|danone|presunto\w*|mortadela\w*|peito de peru|salame\w*)\b/i,
  ],
  [
    'MERCEARIA_SECA',
    /\b(arroz|feijao|feijoes|macarrao|mac\b|massa\w*|espaguete|penne|parafuso|talharim|miojo|lamen|oleo\w*|azeite\w*|farinha\w*|biju|polvilho|fuba|acucar\w*|adocante\w*|cafe\w*|sal\b|molho\w*|extrato\w*|enlatado\w*|milho\w*|ervilha\w*|sardinha\w*|sard\b|atum|lentilha\w*|grao de bico|vinagre\w*|mol tom|ext tom|bat pa\b|batata palha|yoki|salsaretti|conserva\w*|maionese\w*|maion\b|ketchup|mostarda|canjica|sucrilhos|cereal|cereais|cer\b|aveia|granola|caldo\w*|sazon|knorr|maggi|sabor ami|curry|tempero\w*|temp\b|siamar|kitano|colorau|cominho|oregano|pimenta do reino|chocolate\w*|choc\b|ch\b|garoto|lacta|nestle|barra chocolate|bombom|bombons|achocolatado\w*|nescau|toddy|gelatina\w*|po gel\b|ervas finas|fermento|amido de milho|maizena|azeitona\w*|palmito\w*|pipoca|amendoim|castanha\w*|nozes|geleia\w*|mel\b|doce de leite|goiabada)\b/i,
  ],
  [
    'ACOUGUE_E_PEIXARIA',
    /\b(picanha|alcatra|contra\s*file|contrafile|maminha|costela\w*|frango\w*|fgo\b|coxa\w*|sobrecoxa\w*|peito de frango|asa de frango|carne\w*|bov\w*|suin\w*|peixe\w*|salmao|tilapia\w*|merluza|camarao|camaroes|linguica\w*|ling\b|salsicha\w*|bife\w*|acougue|bacon|pernil|mignon|file mignon|patinho|acem|musculo|cupim|paleta|pescado\w*|bacalhau|toscana|calabresa|miolo acem|file de frango|charque|carne seca|fraldinha|lagarto|figado|coracao de frango|moela|lombo)\b/i,
  ],
  [
    'HORTIFRUTI_FRUTAS',
    /\b(maca|macas|banana\w*|laranja\w*|uva\w*|morango\w*|abacaxi\w*|melancia\w*|melao|meloes|mamao|mamoes|limao|limoes|pera\w*|manga\w*|maracuja\w*|kiwi\w*|pessego\w*|goiaba\w*|tangerina\w*|mexerica\w*|ponkan|ameixa\w*|cereja\w*|abacate\w*|caqui\w*|figo\w*|jabuticaba\w*|acerola\w*|pitaya\w*|coco\w*|framboesa\w*|amora\w*|mirtilo\w*)\b/i,
  ],
  [
    'HORTIFRUTI_VERDURAS_E_LEGUMES',
    /\b(alface\w*|tomate\w*|cebola\w*|cebolinha\w*|batata\w*|cenoura\w*|alho\w*|pimentao|pimentoes|pimenta\w*|chuchu\w*|abobrinha\w*|abobora\w*|abob\b|couve\w*|brocolis|espinafre\w*|repolho\w*|mandioca\w*|mandioquinha\w*|aipim|macaxeira|rucula\w*|cheiro verde|hortalica\w*|coentro\w*|agriao|salsa|salsinha|manjericao|hortela|alecrim|acelga|escarola|chicoria|beterraba\w*|vagem|vagens|pepino\w*|berinjela\w*|quiabo\w*|jil[oó]\w*|inhame\w*|car[aá]\w*|rabanete\w*|nabo\w*|gengibre\w*|cogumelo\w*|champignon|shimeji|shitake|hidroponic\w*)\b/i,
  ],
]
