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
  /**
   * Código da categoria-pai. Só as subcategorias têm. Os gráficos financeiros
   * somam pelo pai; o trajeto (`ordemPadrao`) não depende dele.
   */
  categoriaPai?: string
}

/**
 * Usada quando nenhuma regra reconhece o produto. Como a mercearia tem
 * subcategorias, um item que fica nela é, quase sempre, um não reconhecido.
 */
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
    codigo: 'GRAOS_E_CEREAIS',
    nome: 'Grãos e Cereais',
    descricao: 'Arroz, feijão, lentilha, grão-de-bico e milho de pipoca',
    icone: 'Wheat',
    cor: '#a16207',
    emoji: '🌾',
    ordemPadrao: 6,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'MASSAS',
    nome: 'Massas',
    descricao: 'Macarrão, massas para lasanha e macarrão instantâneo',
    icone: 'Utensils',
    cor: '#d97706',
    emoji: '🍝',
    ordemPadrao: 7,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'FARINHAS_E_PREPAROS',
    nome: 'Farinhas e Preparos',
    descricao: 'Farinhas, amido, fermento, misturas para bolo e sopas',
    icone: 'ChefHat',
    cor: '#b45309',
    emoji: '🥣',
    ordemPadrao: 8,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'ACUCAR_E_ADOCANTES',
    nome: 'Açúcar e Adoçantes',
    descricao: 'Açúcar refinado, cristal e mascavo e adoçantes',
    icone: 'Cuboid',
    cor: '#64748b',
    emoji: '🍚',
    ordemPadrao: 9,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'OLEOS_AZEITES_E_VINAGRES',
    nome: 'Óleos, Azeites e Vinagres',
    descricao: 'Óleos de cozinha, azeites e vinagres',
    icone: 'Droplet',
    cor: '#65a30d',
    emoji: '🫒',
    ordemPadrao: 10,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'MOLHOS_E_CONDIMENTOS',
    nome: 'Molhos e Condimentos',
    descricao: 'Molho e extrato de tomate, maionese, ketchup e mostarda',
    icone: 'Soup',
    cor: '#e11d48',
    emoji: '🥫',
    ordemPadrao: 11,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'TEMPEROS_E_ESPECIARIAS',
    nome: 'Temperos e Especiarias',
    descricao: 'Sal, caldos, ervas secas e temperos prontos',
    icone: 'Leaf',
    cor: '#15803d',
    emoji: '🧂',
    ordemPadrao: 12,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'ENLATADOS_E_CONSERVAS',
    nome: 'Enlatados e Conservas',
    descricao: 'Atum, sardinha, milho, ervilha, azeitona e palmito',
    icone: 'Archive',
    cor: '#0f766e',
    emoji: '🐟',
    ordemPadrao: 13,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'CAFES_CHAS_E_ACHOCOLATADOS',
    nome: 'Cafés, Chás e Achocolatados',
    descricao: 'Café, cápsulas, chás secos e achocolatados',
    icone: 'Coffee',
    cor: '#78350f',
    emoji: '☕',
    ordemPadrao: 14,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'MATINAIS',
    nome: 'Matinais',
    descricao: 'Aveia, granola e cereais matinais',
    icone: 'Sunrise',
    cor: '#ea580c',
    emoji: '🥛',
    ordemPadrao: 15,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'LEITE_CONDENSADO_E_CREMES',
    nome: 'Leite Condensado e Cremes',
    descricao: 'Leite condensado, creme de leite e chantilly',
    icone: 'Milk',
    cor: '#0369a1',
    emoji: '🍮',
    ordemPadrao: 16,
    categoriaPai: 'LATICINIOS_E_OVOS',
  },
  {
    codigo: 'DOCES_E_SOBREMESAS',
    nome: 'Doces e Sobremesas',
    descricao: 'Chocolates, balas, gelatinas, geleias e doces em pasta',
    icone: 'Candy',
    cor: '#be185d',
    emoji: '🍫',
    ordemPadrao: 17,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'BISCOITOS_E_TORRADAS',
    nome: 'Biscoitos e Torradas',
    descricao: 'Biscoitos doces e salgados, bolachas, wafers e torradas',
    icone: 'Cookie',
    cor: '#c2410c',
    emoji: '🍪',
    ordemPadrao: 18,
    categoriaPai: 'PADARIA_E_CONFEITARIA',
  },
  {
    codigo: 'SNACKS_E_SALGADINHOS',
    nome: 'Snacks e Salgadinhos',
    descricao: 'Salgadinhos, batata palha, pipoca, castanhas e frutas secas',
    icone: 'Popcorn',
    cor: '#9333ea',
    emoji: '🍿',
    ordemPadrao: 19,
    categoriaPai: 'MERCEARIA_SECA',
  },
  {
    codigo: 'MERCEARIA_SECA',
    nome: 'Mercearia Seca',
    descricao: 'Arroz, feijão, massas, óleos e grãos',
    icone: 'Package',
    cor: '#6d28d9',
    emoji: '🛒',
    ordemPadrao: 20,
  },
  {
    codigo: 'CONGELADOS',
    nome: 'Congelados',
    descricao: 'Pratos prontos, sorvetes e vegetais congelados',
    icone: 'Snowflake',
    cor: '#3b82f6',
    emoji: '❄️',
    ordemPadrao: 21,
  },
  {
    codigo: 'BEBIDAS',
    nome: 'Bebidas',
    descricao: 'Sucos, refrigerantes, águas e bebidas alcoólicas',
    icone: 'Wine',
    cor: '#db2777',
    emoji: '🥤',
    ordemPadrao: 22,
  },
  {
    codigo: 'LIMPEZA',
    nome: 'Limpeza',
    descricao: 'Detergentes, desinfetantes e sabão em pó',
    icone: 'SprayCan',
    cor: '#06b6d4',
    emoji: '🧼',
    ordemPadrao: 23,
  },
  {
    codigo: 'HIGIENE_E_BELEZA',
    nome: 'Higiene e Beleza',
    descricao: 'Shampoo, sabonete, creme dental e cosméticos',
    icone: 'Sparkles',
    cor: '#f472b6',
    emoji: '✨',
    ordemPadrao: 24,
  },
  {
    codigo: 'PET_SHOP',
    nome: 'Pet Shop',
    descricao: 'Rações e itens para animais de estimação',
    icone: 'PawPrint',
    cor: '#f97316',
    emoji: '🐾',
    ordemPadrao: 25,
  },
  {
    codigo: 'UTILIDADES_DOMESTICAS',
    nome: 'Utilidades Domésticas',
    descricao: 'Utensílios de cozinha, lâmpadas e bazar',
    icone: 'Lamp',
    cor: '#475569',
    emoji: '🏠',
    ordemPadrao: 26,
  },
]

/**
 * Regras das categorias-pai. Avaliadas em ordem: a primeira que casar vence.
 * Esperam texto minúsculo e sem acentos. Um código pode aparecer mais de uma
 * vez quando parte dos termos precisa vir antes de outra categoria.
 */
export const REGRAS_CATEGORIAS: Array<[string, RegExp]> = [
  [
    'LIMPEZA',
    /\b(detergente\w*|det\b|desinfetante\w*|des\b|lysoform|sabao|amaciante\w*|agua sanitaria|alvejante\w*|cloro|esponja\w*|scotch brite|bombril|ype|veja|limpador\w*|desengordurante\w*|multiuso|vassoura\w*|rodo\w*|saco\w* (de |para )?lixo|lustra|lixivia|inseticida\w*|guardanapo\w*|guard\b|papel toalha|toalha papel|lava roupas|lav r\b|omo|tixan|ariel|comfort|downy|brilhante)\b/i,
  ],
  [
    'HIGIENE_E_BELEZA',
    /\b(shampoo\w*|xampu\w*|shamp\b|condicionador\w*|cond\b|sabonete\w*|sab l\b|sab emb\b|sab\b|creme dental|pasta\w* dente\w*|escova\w* dente\w*|desodorante\w*|desod\b|absorvente\w*|cotonete\w*|hidratante\w*|perfume\w*|fio dental|papel higienico|p hig\b|haste\w* flex\w*|hast cot\b|esc\b|fralda\w*|protetor solar|esmalte\w*|acetona|algodao|enxaguante|listerine|colgate|oral b|rexona|dove|nivea)\b/i,
  ],
  [
    'PET_SHOP',
    /\b(racao|racoes|petisco\w*|(?<!\b(refrigerante|guarana|coca|fanta|sprite|pepsi|soda|tonica|schweppes|agua|suco|nectar|cha|energetico|oleo|azeite|vinagre)\b.*)pet\b|pedigree|whiskas|golden|premier|areia\w* (sanitaria\w* )?(para |p )?gato\w*|coleira\w*|cachorro\w*|caes|canin\w*|felin\w*|sach[eê]\w* gato|sach[eê]\w* cao)\b/i,
  ],
  [
    'UTILIDADES_DOMESTICAS',
    /\b(lampada\w*|pilha\w*|panela\w*|copo\w*|(?<!queijo )prato\w*|talher\w*|bateria\w*|utensilio\w*|bazar|filtro\w* de papel|filtro\w* papel|filtro\w* cafe|papel aluminio|filme pvc|plastico filme|fosforo\w*|isqueiro\w*|vela\w*|prendedor\w*|tupperware|pote\w* plastico)\b/i,
  ],
  // Antes de padaria, bebidas, laticínios e carnes: o sabor do produto não pode
  // decidir ("macarrão com ovos", "salgadinho de queijo", "caldo de carne"). Os
  // termos com ^ só valem no início do nome, porque também são sabores ou
  // ingredientes de outros produtos ("sorvete doce de leite", "manteiga com sal").
  [
    'MERCEARIA_SECA',
    /\b((?<!vagem )macarrao|miojo|lamen|feijao|feijoes|farinha\w*|farofa\w*|molho\w*|caldo\w*|sazon|knorr|sopa\w*|gelatina\w*|achocolatado\w*|(mistura|massa|mist) (para |p )?bolo\w*|^leite (de )?coco|^doce (de )?leite|^uva\w* passa\w*|^coco ralado|^acucar\w*|^adoc\w*|^sal|^pipoca\w*|^choc|^chocolate\w*|^cafe\w*|^feij|batata palha|salgadinho\w*|doritos|cheetos|ruffles|fandangos|pringles|ovo\w* (de )?pascoa)\b/i,
  ],
  [
    'PADARIA_E_CONFEITARIA',
    /\b(pao|paes|biscoito\w*|bisc\b|bolacha\w*|rosquinha\w*|rosq\b|wafer\w*|cookie\w*|cracker\w*|bolo\b|bolos\b|bolinho\w*|torta\w*|croissant\w*|baguete\w*|salgado\w*|coxinha\w*|empada\w*|pastel|pasteis|torrada\w*|panetone\w*|confeitaria|padaria|bisnaguinha\w*|bisn\b|sonho\w*|brioche\w*)\b/i,
  ],
  [
    'CONGELADOS',
    /\b(congelad\w*|cong\b|sorvete\w*|pizza\w*|lasanha\w*|nugget\w*|hamburguer\w*|steak\w*|batata cong\w*|polpa\w* de fruta\w*|acai|gelo|pao de queijo cong\w*)\b/i,
  ],
  [
    'BEBIDAS',
    /\b(refrigerante\w*|refr\b|refri\b|ref\b|schweppes|coca|coca-cola|pepsi|guarana\w*|fanta|sprite|suco\w*|nectar|cerveja\w*|cerv\b|chopp|vinho\w*|vodka|whisky|gin|energetico\w*|energ\b|baly|red bull|monster|tonica|cha\b|chas\b|ice|gatorade|h2oh|agua\w*(?! sanitaria)|espumante\w*|cachaca|aguardente|isotonic\w*)\b/i,
  ],
  [
    'LATICINIOS_E_OVOS',
    /\b(leite\w*|lte\b|creme leit\w*|iog\b|queijo\w*|qjo\b|mussarela|mucarela|parmesao|iogurte\w*|requeijao|req\b|(?<!couve |feijao )manteiga|margarina|ovo\w*|nata|creme de leite|leite condensado|coalhada|ricota|gorgonzola|provolone|catupiry|chantilly|yakult|leite fermentado|danone|presunto\w*|mortadela\w*|peito de peru|salame\w*)\b/i,
  ],
  [
    'MERCEARIA_SECA',
    /\b(arroz|feijao|feijoes|(?<!vagem )macarrao|mac\b|massa\w*|espaguete|penne|parafuso|talharim|miojo|lamen|oleo\w*|azeite\w*|farinha\w*|biju|polvilho|fuba|acucar\w*|adocante\w*|cafe\w*|sal\b|molho\w*|extrato\w*|enlatado\w*|milho\w*|ervilha\w*|sardinha\w*|sard\b|atum|lentilha\w*|grao de bico|vinagre\w*|mol tom|ext tom|bat pa\b|batata palha|yoki|salsaretti|conserva\w*|maionese\w*|maion\b|ketchup|mostarda|most\b|oreg\b|bicarb\w*|canjica|sucrilhos|cereal|cereais|cer\b|aveia|granola|caldo\w*|sazon|knorr|maggi|sabor ami|curry|tempero\w*|temp\b|siamar|kitano|colorau|cominho|oregano|pimenta (do )?reino|chocolate\w*|choc\b|ch\b|garoto|lacta|nestle|barra chocolate|bombom|bombons|achocolatado\w*|nescau|toddy|gelatina\w*|po gel\b|ervas finas|fermento|amido de milho|maizena|azeitona\w*|palmito\w*|pipoca|amendoim|castanha\w*|nozes|geleia\w*|mel\b|doce de leite|goiabada)\b/i,
  ],
  [
    'ACOUGUE_E_PEIXARIA',
    /\b(picanha|alcatra|contra\s*file|contrafile|maminha|costela\w*|frango\w*|fgo\b|frng\b|bisteca\w*|coxa\w*|sobrecoxa\w*|peito de frango|asa de frango|carne\w*|bov\w*|suin\w*|peixe\w*|salmao|tilapia\w*|merluza|camarao|camaroes|linguica\w*|ling\b|salsicha\w*|bife\w*|acougue|bacon|pernil|mignon|file mignon|patinho|acem|musculo|cupim|paleta|pescado\w*|bacalhau|toscana|calabresa|miolo acem|file de frango|charque|carne seca|fraldinha|lagarto|figado|coracao de frango|moela|lombo)\b/i,
  ],
  [
    'HORTIFRUTI_FRUTAS',
    /\b(maca|macas|banana\w*|laranja\w*|laran\b|uva\w*|morango\w*|abacaxi\w*|melancia\w*|melao|meloes|mamao|mamoes|limao|limoes|pera\w*|manga\w*|maracuja\w*|kiwi\w*|pessego\w*|goiaba\w*|tangerina\w*|mexerica\w*|ponkan|ameixa\w*|cereja\w*|abacate\w*|caqui\w*|figo\w*|jabuticaba\w*|acerola\w*|pitaya\w*|coco\w*|framboesa\w*|amora\w*|mirtilo\w*)\b/i,
  ],
  [
    'HORTIFRUTI_VERDURAS_E_LEGUMES',
    /\b(alface\w*|tomate\w*|cebola\w*|cebolinha\w*|batata\w*|cenoura\w*|alho\w*|pimentao|pimentoes|pimenta\w*|chuchu\w*|abobrinha\w*|abobora\w*|abob\b|couve\w*|brocolis|espinafre\w*|repolho\w*|mandioca\w*|mandioquinha\w*|aipim|macaxeira|rucula\w*|cheiro verde|hortalica\w*|coentro\w*|agriao|salsa|salsinha|salsao|manjericao|hortela|alecrim|acelga|escarola|chicoria|beterraba\w*|vagem|vagens|pepino\w*|berinjela\w*|quiabo\w*|jil[oó]\w*|inhame\w*|car[aá]\w*|rabanete\w*|nabo\w*|gengibre\w*|cogumelo\w*|champignon|shimeji|shitake|hidroponic\w*)\b/i,
  ],
]

/**
 * Regras que refinam uma categoria-pai para uma das suas subcategorias. Só são
 * avaliadas depois que o pai foi definido; se nenhuma casar, o produto fica no
 * pai. Também em ordem: a primeira que casar vence.
 */
export const REGRAS_SUBCATEGORIAS: Record<string, Array<[string, RegExp]>> = {
  PADARIA_E_CONFEITARIA: [
    [
      'BISCOITOS_E_TORRADAS',
      /\b(biscoito\w*|bolacha\w*|rosquinha\w*|rosq\b|wafer\w*|cookie\w*|cracker\w*|torrada\w*)\b/i,
    ],
  ],
  LATICINIOS_E_OVOS: [
    [
      'LEITE_CONDENSADO_E_CREMES',
      /\b(leite condensado|leite moca|creme (de )?leit\w*|chantilly)\b/i,
    ],
  ],
  MERCEARIA_SECA: [
    [
      'SNACKS_E_SALGADINHOS',
      /\b(barra\w* (de )?cerea\w*|batata pa(lha)?\b|salgadinho\w*|chips|doritos|cheetos|ruffles|fandangos|pringles|torresmo\w*)\b/i,
    ],
    [
      'MATINAIS',
      /\b(aveia|granola\w*|cerea(l|is)|cer\b|sucrilhos|musli|farinha lactea|mucilon|neston|nesfit)\b/i,
    ],
    [
      'CAFES_CHAS_E_ACHOCOLATADOS',
      /\b(cafe\w*|cappuccino|capuccino|achoc\w*|nescau|toddy|ovomaltine|nesquik|choc\w* (em )?po|cha\b|chas\b)\b/i,
    ],
    [
      'ENLATADOS_E_CONSERVAS',
      /\b(atum|sardinha\w*|azeitona\w*|palmito\w*|conserva\w*|enlatado\w*|leite (de )?coco)\b/i,
    ],
    [
      'FARINHAS_E_PREPAROS',
      /\b(sopa\w*|(mistura|massa|mist) (para |p )?(bolo\w*|pao|pizza|pastel))\b/i,
    ],
    ['MASSAS', /\b(macarrao|miojo|lamen|espaguete|penne|parafuso|talharim)\b/i],
    [
      'MOLHOS_E_CONDIMENTOS',
      /\b(molho\w*|extrato\w*|passata\w*|polpa (de )?tomate|massa (de )?tomate|salsaretti|maionese\w*|ketchup|catchup|mostarda|most\b|shoyu|barbecue)\b/i,
    ],
    [
      'OLEOS_AZEITES_E_VINAGRES',
      /\b(oleo\w*|azeite\w*|vinagre\w*|aceto balsamico)\b/i,
    ],
    [
      'FARINHAS_E_PREPAROS',
      /\b(farinha\w*|farofa\w*|biju|polvilho|fuba|amido|maizena|fermento|tapioca|cuscuz|flocao)\b/i,
    ],
    [
      'TEMPEROS_E_ESPECIARIAS',
      /(^sal\b|\b(sal (refinado|grosso|marinho|rosa|light)|tempero\w*|temp\b|caldo\w*|sazon|knorr|maggi|sabor ami|curry|colorau|cominho|oregano|oreg\b|pimenta (do )?reino|ervas finas|louro|acafrao|curcuma|paprica|canela|bicarb\w*|siamar|kitano)\b)/i,
    ],
    [
      'DOCES_E_SOBREMESAS',
      /\b(chocolate\w*|choc\b|ch\b|bombom|bombons|gelatina\w*|po gel\b|geleia\w*|mel\b|doce (de )?leite|goiabada|marmelada|coco ralado|pacoca\w*|pudim|bala\w*|chiclete\w*|pirulito\w*|nutella|ovo\w* (de )?pascoa|garoto|lacta|nestle)\b/i,
    ],
    [
      'SNACKS_E_SALGADINHOS',
      /\b((?<!milho (de |para |p )?)pipoca\w*|amendoim|amendoins|castanha\w*|nozes|amendoa\w*|pistache\w*|uva\w* passa\w*)\b/i,
    ],
    [
      'GRAOS_E_CEREAIS',
      /\b(arroz|feijao|feijoes|feij\b|lentilha\w*|grao de bico|canjica|quinoa|linhaca|chia|soja|milho (de |para |p )?pipoca)\b/i,
    ],
    ['ENLATADOS_E_CONSERVAS', /\b(milho\w*|ervilha\w*)\b/i],
    [
      'ACUCAR_E_ADOCANTES',
      /\b((?<!\b(sem|zero|0|s) )acucar\w*|adoc\w*|stevia|xilitol)\b/i,
    ],
    ['MASSAS', /\bmassa\w*\b/i],
  ],
}
