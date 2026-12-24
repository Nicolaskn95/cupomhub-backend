import {
  expandirAbreviacoesFiscais,
  sanitizarDescricaoProduto,
} from '../produto-catalogo/utils/sanitizar-produto.util'
import {
  CATEGORIAS_CATALOGO,
  CODIGO_CATEGORIA_FALLBACK,
  REGRAS_CATEGORIAS,
  REGRAS_SUBCATEGORIAS,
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

function primeiraRegra(
  regras: Array<[string, RegExp]>,
  textoNormalizado: string,
): string | null {
  return regras.find(([, regex]) => regex.test(textoNormalizado))?.[0] ?? null
}

/**
 * Troca uma categoria-pai pela subcategoria que os textos indicam. Devolve o
 * mesmo código quando ele não tem subcategorias ou quando nenhuma regra casa.
 * Nunca muda de pai, então os totais financeiros não se alteram.
 */
export function refinarCategoria(
  codigo: string,
  textos: Array<string | null | undefined>,
): string {
  const regras = REGRAS_SUBCATEGORIAS[codigo]
  if (!regras) return codigo

  for (const texto of textosPreenchidos(textos)) {
    const subcategoria = primeiraRegra(regras, normalizarParaRegras(texto))
    if (subcategoria) return subcategoria
  }
  return codigo
}

/**
 * Retorna o código mais específico que as regras indicam, ou null se nenhuma
 * casar.
 */
export function classificarPorRegras(
  textos: Array<string | null | undefined>,
): string | null {
  for (const texto of textosPreenchidos(textos)) {
    const codigo = primeiraRegra(REGRAS_CATEGORIAS, normalizarParaRegras(texto))
    if (codigo) return refinarCategoria(codigo, [texto, ...textos])

    const mercearia = refinarCategoria(CODIGO_CATEGORIA_FALLBACK, [texto])
    if (mercearia !== CODIGO_CATEGORIA_FALLBACK) return mercearia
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

function refinarInfo(
  info: CategoriaItemInfo,
  textos: Array<string | null | undefined>,
): CategoriaItemInfo {
  const codigo = refinarCategoria(info.categoriaCodigo, textos)
  const refinada =
    codigo !== info.categoriaCodigo ? INFO_POR_CODIGO.get(codigo) : undefined
  return { ...(refinada ?? info) }
}

/**
 * Decide a categoria de um produto. Prioridade: prefixo do usuário, categoria
 * já gravada no item, regras do catálogo e, por fim, o fallback.
 *
 * Prefixo ou categoria gravada que apontam para uma categoria-pai só restringem
 * a escolha: o nome do produto ainda define a subcategoria dentro desse pai.
 *
 * `prefixosOrdenados` deve vir de `ordenarPrefixos`.
 */
export function resolverCategoria(
  produto: ProdutoParaCategorizar,
  prefixosOrdenados: PrefixoComCategoria[] = [],
): CategoriaResolvida {
  const { nomeOriginal, termoFalado, nome, codigoSalvo } = produto

  const textos = [termoFalado, nome, nomeOriginal]

  const porPrefixo = buscarPorPrefixo(
    textosPreenchidos([nomeOriginal, termoFalado, nome]),
    prefixosOrdenados,
  )
  if (porPrefixo) {
    return { categoria: refinarInfo(porPrefixo, textos), origem: 'PREFIXO' }
  }

  // O fallback gravado pode ser só um "não reconhecido" de uma versão anterior
  // das regras, então o produto passa pelas regras de novo.
  const salva =
    codigoSalvo && codigoSalvo !== CODIGO_CATEGORIA_FALLBACK
      ? INFO_POR_CODIGO.get(codigoSalvo)
      : undefined
  if (salva) return { categoria: refinarInfo(salva, textos), origem: 'SALVA' }

  const codigoRegra = classificarPorRegras(textos)
  const porRegra = codigoRegra ? INFO_POR_CODIGO.get(codigoRegra) : undefined
  if (porRegra) return { categoria: { ...porRegra }, origem: 'REGRA' }

  return { categoria: { ...INFO_FALLBACK }, origem: 'FALLBACK' }
}
