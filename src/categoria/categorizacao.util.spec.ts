import { readFileSync } from 'fs'
import { join } from 'path'
import {
  classificarPorRegras,
  ordenarPrefixos,
  resolverCategoria,
} from './categorizacao.util'
import { CATEGORIAS_CATALOGO, REGRAS_CATEGORIAS } from './categorias.catalogo'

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

    it('toda regra deve apontar para uma categoria existente', () => {
      const codigos = CATEGORIAS_CATALOGO.map((c) => c.codigo)
      for (const [codigo] of REGRAS_CATEGORIAS) {
        expect(codigos).toContain(codigo)
      }
    })
  })

  describe('resolverCategoria', () => {
    it('deve priorizar o prefixo do usuário sobre a categoria gravada e as regras', () => {
      const { categoria, origem } = resolverCategoria(
        { nomeOriginal: 'LEITE COCO SOCOCO', codigoSalvo: 'LATICINIOS_E_OVOS' },
        [prefixo('LEITE COCO', 'MERCEARIA_SECA', 'Mercearia Seca')],
      )
      expect(origem).toBe('PREFIXO')
      expect(categoria.categoriaCodigo).toBe('MERCEARIA_SECA')
    })

    it('deve usar o prefixo mais específico', () => {
      const prefixos = ordenarPrefixos([
        prefixo('LEITE', 'LATICINIOS_E_OVOS'),
        prefixo('LEITE COCO', 'MERCEARIA_SECA'),
      ])
      const { categoria } = resolverCategoria(
        { nomeOriginal: 'LEITE COCO SOCOCO' },
        prefixos,
      )
      expect(categoria.categoriaCodigo).toBe('MERCEARIA_SECA')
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
      const reconhecido = resolverCategoria({ nomeOriginal: 'ARROZ CAMIL 5KG' })
      const desconhecido = resolverCategoria({ nomeOriginal: 'XPTO 123' })

      expect(reconhecido.categoria.categoriaCodigo).toBe('MERCEARIA_SECA')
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
    const MINIMO_DE_ACERTOS = 48

    it('não deve acertar menos produtos do que hoje', () => {
      const [, ...linhas] = readFileSync(
        join(__dirname, '__fixtures__', 'produtos-rotulados.csv'),
        'utf8',
      )
        .trim()
        .split('\n')

      const erros = linhas
        .map((linha) => linha.split(','))
        .map(([nome, esperado]) => ({
          nome,
          esperado,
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
