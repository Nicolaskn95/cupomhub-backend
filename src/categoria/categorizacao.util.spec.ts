import { readFileSync } from 'fs'
import { join } from 'path'
import {
  classificarPorRegras,
  ordenarPrefixos,
  refinarCategoria,
  resolverCategoria,
} from './categorizacao.util'
import {
  CATEGORIAS_CATALOGO,
  REGRAS_CATEGORIAS,
  REGRAS_SUBCATEGORIAS,
} from './categorias.catalogo'

const paiDe = new Map(
  CATEGORIAS_CATALOGO.map((c) => [c.codigo, c.categoriaPai ?? c.codigo]),
)

const prefixo = (texto: string, codigo: string, nome = codigo) => ({
  prefixo: texto,
  categoria: { codigo, nome },
})

describe('categorizacao.util', () => {
  describe('catálogo', () => {
    it('não deve repetir códigos nem posições', () => {
      const total = CATEGORIAS_CATALOGO.length
      expect(new Set(CATEGORIAS_CATALOGO.map((c) => c.codigo)).size).toBe(total)
      expect(new Set(CATEGORIAS_CATALOGO.map((c) => c.ordemPadrao)).size).toBe(
        total,
      )
    })

    it('deve ter só dois níveis: o pai de uma subcategoria é uma categoria principal', () => {
      for (const { categoriaPai } of CATEGORIAS_CATALOGO) {
        if (categoriaPai) expect(paiDe.get(categoriaPai)).toBe(categoriaPai)
      }
    })

    it('toda regra principal deve apontar para uma categoria principal', () => {
      for (const [codigo] of REGRAS_CATEGORIAS) {
        expect(paiDe.get(codigo)).toBe(codigo)
      }
    })

    it('toda regra de refino deve ficar dentro do próprio pai', () => {
      for (const [pai, regras] of Object.entries(REGRAS_SUBCATEGORIAS)) {
        for (const [codigo] of regras) {
          expect([codigo, paiDe.get(codigo)]).toEqual([codigo, pai])
        }
      }
    })

    it('toda subcategoria deve ter ao menos uma regra', () => {
      const comRegra = new Set(
        Object.values(REGRAS_SUBCATEGORIAS).flatMap((r) => r.map(([c]) => c)),
      )
      const semRegra = CATEGORIAS_CATALOGO.filter(
        (c) => c.categoriaPai && !comRegra.has(c.codigo),
      )
      expect(semRegra).toEqual([])
    })
  })

  describe('refinarCategoria', () => {
    it('nunca deve sair da categoria-pai informada', () => {
      expect(refinarCategoria('LATICINIOS_E_OVOS', ['ARROZ CAMIL'])).toBe(
        'LATICINIOS_E_OVOS',
      )
      expect(refinarCategoria('BEBIDAS', ['ARROZ CAMIL'])).toBe('BEBIDAS')
    })

    it('deve deixar no pai um texto genérico demais', () => {
      expect(refinarCategoria('LATICINIOS_E_OVOS', ['CREME DE'])).toBe(
        'LATICINIOS_E_OVOS',
      )
    })
  })

  describe('classificarPorRegras', () => {
    it.each([
      // O sabor ou o ingrediente não decide
      ['MACARRAO BARILLA OVOS', 'MASSAS'],
      ['MOLHO BOLONHESA', 'MOLHOS_E_CONDIMENTOS'],
      ['SALG DORITOS QUEIJO NACHO', 'SNACKS_E_SALGADINHOS'],
      ['PIPOCA MICRO MANTEIGA', 'SNACKS_E_SALGADINHOS'],
      ['CHOC LACTA AO LEITE 80G', 'DOCES_E_SOBREMESAS'],
      ['SORVETE DOCE DE LEITE', 'CONGELADOS'],
      ['GELATINA ZERO ACUCAR', 'DOCES_E_SOBREMESAS'],
      ['SARD COQUEIRO OLEO', 'ENLATADOS_E_CONSERVAS'],
      // Palavras iguais, produtos diferentes
      ['MILHO PIPOCA YOKI', 'GRAOS_E_CEREAIS'],
      ['MILHO VERDE QUERO', 'ENLATADOS_E_CONSERVAS'],
      ['CEREAL NESCAU', 'MATINAIS'],
      ['ACHOC PO NESCAU', 'CAFES_CHAS_E_ACHOCOLATADOS'],
      ['FEIJAO MANTEIGA', 'GRAOS_E_CEREAIS'],
      ['COUVE MANTEIGA', 'HORTIFRUTI_VERDURAS_E_LEGUMES'],
      ['VAGEM MACARRAO', 'HORTIFRUTI_VERDURAS_E_LEGUMES'],
      ['QUEIJO PRATO', 'LATICINIOS_E_OVOS'],
      ['CARNE SECA CHARQUE', 'ACOUGUE_E_PEIXARIA'],
      // "REF" é refinado aqui e refrigerante no resto; "PET" é a garrafa
      ['ACUCAR UNIAO REF 1KG', 'ACUCAR_E_ADOCANTES'],
      ['REF GUARANA 2L', 'BEBIDAS'],
      ['OLEO SOJA PET 900ML', 'OLEOS_AZEITES_E_VINAGRES'],
      ['TAPETE HIGIENICO PET', 'PET_SHOP'],
    ])('%s deve ser %s', (nome, esperado) => {
      expect(classificarPorRegras([nome])).toBe(esperado)
    })
  })

  describe('resolverCategoria', () => {
    it('deve priorizar o prefixo do usuário sobre a categoria gravada e as regras', () => {
      const { categoria, origem } = resolverCategoria(
        { nomeOriginal: 'LEITE COCO SOCOCO', codigoSalvo: 'LATICINIOS_E_OVOS' },
        [prefixo('LEITE COCO', 'BEBIDAS', 'Bebidas')],
      )
      expect(origem).toBe('PREFIXO')
      expect(categoria.categoriaCodigo).toBe('BEBIDAS')
    })

    it('deve usar o prefixo mais específico', () => {
      const prefixos = ordenarPrefixos([
        prefixo('LEITE', 'LATICINIOS_E_OVOS'),
        prefixo('LEITE COCO', 'BEBIDAS'),
      ])
      const { categoria } = resolverCategoria(
        { nomeOriginal: 'LEITE COCO SOCOCO' },
        prefixos,
      )
      expect(categoria.categoriaCodigo).toBe('BEBIDAS')
    })

    it('prefixo de uma categoria-pai deve só restringir a escolha', () => {
      const prefixos = [prefixo('LEITE', 'LATICINIOS_E_OVOS', 'Laticínios')]
      const resolver = (nomeOriginal: string) =>
        resolverCategoria({ nomeOriginal }, prefixos)

      expect(resolver('LEITE COND MOCA')).toMatchObject({
        origem: 'PREFIXO',
        categoria: {
          categoriaCodigo: 'LEITE_CONDENSADO_E_CREMES',
          categoriaNome: 'Leite Condensado e Cremes',
        },
      })
      expect(resolver('LEITE ITALAC').categoria.categoriaCodigo).toBe(
        'LATICINIOS_E_OVOS',
      )
      // Pela regra seria mercearia, mas o usuário disse que é laticínio.
      expect(resolver('LEITE COCO').categoria.categoriaCodigo).toBe(
        'LATICINIOS_E_OVOS',
      )
    })

    it('deve respeitar o prefixo que já aponta para uma subcategoria', () => {
      const { categoria } = resolverCategoria({ nomeOriginal: 'ARROZ DOCE' }, [
        prefixo('ARROZ', 'DOCES_E_SOBREMESAS', 'Doces'),
      ])
      expect(categoria.categoriaCodigo).toBe('DOCES_E_SOBREMESAS')
    })

    it('deve refinar a categoria-pai gravada em listas antigas', () => {
      const { categoria, origem } = resolverCategoria({
        nomeOriginal: 'BISC OREO 90G',
        codigoSalvo: 'PADARIA_E_CONFEITARIA',
      })
      expect(origem).toBe('SALVA')
      expect(categoria.categoriaCodigo).toBe('BISCOITOS_E_TORRADAS')
    })

    it('deve reclassificar o fallback gravado em listas antigas', () => {
      const { categoria, origem } = resolverCategoria({
        nomeOriginal: 'CERV BRAHMA 350ML',
        codigoSalvo: 'MERCEARIA_SECA',
      })
      expect(origem).toBe('REGRA')
      expect(categoria.categoriaCodigo).toBe('BEBIDAS')
    })

    it('deve ignorar prefixo cuja categoria não existe mais', () => {
      const { categoria, origem } = resolverCategoria(
        { nomeOriginal: 'BANANA NANICA' },
        [{ prefixo: 'BANANA', categoria: null }],
      )
      expect(origem).toBe('REGRA')
      expect(categoria.categoriaCodigo).toBe('HORTIFRUTI_FRUTAS')
    })

    it('deve manter a categoria gravada quando não há prefixo', () => {
      const { categoria, origem } = resolverCategoria({
        nomeOriginal: 'BANANA NANICA',
        codigoSalvo: 'CONGELADOS',
      })
      expect(origem).toBe('SALVA')
      expect(categoria.categoriaCodigo).toBe('CONGELADOS')
    })

    it('deve reclassificar quando a categoria gravada é desconhecida', () => {
      const { origem } = resolverCategoria({
        nomeOriginal: 'BANANA NANICA',
        codigoSalvo: 'NAO_EXISTE',
      })
      expect(origem).toBe('REGRA')
    })

    it('deve distinguir mercearia reconhecida de produto não reconhecido', () => {
      const reconhecido = resolverCategoria({
        nomeOriginal: 'ARROZ CAMIL 5KG',
      })
      const desconhecido = resolverCategoria({ nomeOriginal: 'XPTO 123' })

      expect(reconhecido.categoria.categoriaCodigo).toBe('GRAOS_E_CEREAIS')
      expect(reconhecido.origem).toBe('REGRA')
      expect(desconhecido.categoria.categoriaCodigo).toBe('MERCEARIA_SECA')
      expect(desconhecido.origem).toBe('FALLBACK')
    })

    it('deve devolver tudo que a tela precisa para exibir e ordenar', () => {
      expect(
        resolverCategoria({ nomeOriginal: 'BANANA NANICA' }).categoria,
      ).toEqual({
        categoriaCodigo: 'HORTIFRUTI_FRUTAS',
        categoriaNome: 'Frutas',
        categoriaCor: '#eab308',
        categoriaIcone: 'Apple',
        categoriaEmoji: '🍎',
        categoriaOrdem: 1,
      })
    })
  })

  /**
   * Amostra de nomes reais de nota. O mínimo só deve subir: se uma mudança nas
   * regras derrubar este teste, ela piorou a classificação.
   */
  describe('amostra rotulada', () => {
    const MINIMO_DE_ACERTOS = 64

    it('não deve acertar menos produtos do que hoje', () => {
      const [, ...linhas] = readFileSync(
        join(__dirname, '__fixtures__', 'produtos-rotulados.csv'),
        'utf8',
      )
        .trim()
        .split('\n')

      const erros = linhas
        .map((linha) => linha.split(','))
        .map(([nome, categoria, subcategoria]) => ({
          nome,
          esperado: subcategoria || categoria,
          obtido: classificarPorRegras([nome]) ?? 'NENHUMA_REGRA',
        }))
        .filter((r) => r.obtido !== r.esperado)

      const acertos = linhas.length - erros.length
      if (acertos < MINIMO_DE_ACERTOS) {
        throw new Error(
          `${acertos}/${linhas.length} acertos (mínimo ${MINIMO_DE_ACERTOS}):\n` +
            erros
              .map((e) => `  ${e.nome}: ${e.obtido}, esperado ${e.esperado}`)
              .join('\n'),
        )
      }
      expect(acertos).toBeGreaterThanOrEqual(MINIMO_DE_ACERTOS)
    })
  })
})
