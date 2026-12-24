import {
  expandirAbreviacoesFiscais,
  sanitizarDescricaoProduto,
} from '../produto-catalogo/utils/sanitizar-produto.util'
import {
  CATEGORIAS_CATALOGO,
  CODIGO_CATEGORIA_FALLBACK,
  REGRAS_CATEGORIAS,
} from './categorias.catalogo'

export interface CategoriaItemInfo {
  categoriaCodigo: string
  categoriaNome: string
  categoriaCor: string
  categoriaIcone: string
  categoriaEmoji: string
  categoriaOrdem: number
}

/** De onde veio a decisão. FALLBACK significa "nenhuma regra reconheceu". */
export type OrigemCategoria = 'PREFIXO' | 'SALVA' | 'REGRA' | 'FALLBACK'

export interface CategoriaResolvida {
  categoria: CategoriaItemInfo
  origem: OrigemCategoria
}

/** Prefixo do usuário com a categoria já populada. */
export interface PrefixoComCategoria {
  prefixo?: string
  categoria?: unknown
}

export interface ProdutoParaCategorizar {
  nomeOriginal?: string | null
  termoFalado?: string | null
  nome?: string | null
  /** Categoria já gravada no item, se houver. */
  codigoSalvo?: string | null
}

const INFO_POR_CODIGO = new Map<string, CategoriaItemInfo>(
  CATEGORIAS_CATALOGO.map((c) => [
    c.codigo,
    {
      categoriaCodigo: c.codigo,
      categoriaNome: c.nome,
      categoriaCor: c.cor,
      categoriaIcone: c.icone,
      categoriaEmoji: c.emoji,
      categoriaOrdem: c.ordemPadrao,
    },
  ]),
)

const INFO_FALLBACK = INFO_POR_CODIGO.get(CODIGO_CATEGORIA_FALLBACK)!

function textosPreenchidos(textos: Array<string | null | undefined>): string[] {
  return textos.filter((t): t is string => Boolean(t && t.trim()))
}

function normalizarParaRegras(texto: string): string {
  const semSeparadores = sanitizarDescricaoProduto(texto).replace(
    /[/\\_\-.,]/g,
    ' ',
  )
  return expandirAbreviacoesFiscais(semSeparadores).toLowerCase()
}

/** Retorna o código da primeira regra que casar, ou null se nenhuma casar. */
export function classificarPorRegras(
  textos: Array<string | null | undefined>,
): string | null {
  for (const texto of textosPreenchidos(textos)) {
    const normalizado = normalizarParaRegras(texto)
    for (const [codigo, regex] of REGRAS_CATEGORIAS) {
      if (regex.test(normalizado)) return codigo
    }
  }
  return null
}

/** Ordena do prefixo mais específico (mais longo) para o mais genérico. */
export function ordenarPrefixos<T extends PrefixoComCategoria>(
  prefixos: T[],
): T[] {
  return [...prefixos].sort(
    (a, b) => (b.prefixo?.length || 0) - (a.prefixo?.length || 0),
  )
}

function buscarPorPrefixo(
  nomes: string[],
  prefixosOrdenados: PrefixoComCategoria[],
): CategoriaItemInfo | null {
  for (const nome of nomes) {
    const nomeUpper = nome.toUpperCase().trim()
    for (const p of prefixosOrdenados) {
      const prefixo = (p.prefixo || '').toUpperCase().trim()
      if (!prefixo || !nomeUpper.startsWith(prefixo)) continue

      const cat = p.categoria as
        | { codigo?: string; nome?: string; cor?: string; icone?: string }
        | null
        | undefined
      if (!cat?.codigo || !cat.nome) continue

      const padrao = INFO_POR_CODIGO.get(cat.codigo)
      return {
        categoriaCodigo: cat.codigo,
        categoriaNome: cat.nome,
        categoriaCor: cat.cor || (padrao ?? INFO_FALLBACK).categoriaCor,
        categoriaIcone: cat.icone || (padrao ?? INFO_FALLBACK).categoriaIcone,
        categoriaEmoji: padrao?.categoriaEmoji ?? '🏷️',
        categoriaOrdem: (padrao ?? INFO_FALLBACK).categoriaOrdem,
      }
    }
  }
  return null
}

/**
 * Decide a categoria de um produto. Prioridade: prefixo do usuário, categoria
 * já gravada no item, regras do catálogo e, por fim, o fallback.
 *
 * `prefixosOrdenados` deve vir de `ordenarPrefixos`.
 */
export function resolverCategoria(
  produto: ProdutoParaCategorizar,
  prefixosOrdenados: PrefixoComCategoria[] = [],
): CategoriaResolvida {
  const { nomeOriginal, termoFalado, nome, codigoSalvo } = produto

  const porPrefixo = buscarPorPrefixo(
    textosPreenchidos([nomeOriginal, termoFalado, nome]),
    prefixosOrdenados,
  )
  if (porPrefixo) return { categoria: porPrefixo, origem: 'PREFIXO' }

  const salva = codigoSalvo ? INFO_POR_CODIGO.get(codigoSalvo) : undefined
  if (salva) return { categoria: { ...salva }, origem: 'SALVA' }

  const codigoRegra = classificarPorRegras([termoFalado, nome, nomeOriginal])
  const porRegra = codigoRegra ? INFO_POR_CODIGO.get(codigoRegra) : undefined
  if (porRegra) return { categoria: { ...porRegra }, origem: 'REGRA' }

  return { categoria: { ...INFO_FALLBACK }, origem: 'FALLBACK' }
}
