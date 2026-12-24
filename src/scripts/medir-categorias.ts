import * as dotenv from 'dotenv'
import { writeFileSync } from 'fs'
import mongoose from 'mongoose'
import {
  OrigemCategoria,
  ordenarPrefixos,
  PrefixoComCategoria,
  resolverCategoria,
} from '../categoria/categorizacao.util'
import { CODIGO_CATEGORIA_FALLBACK } from '../categoria/categorias.catalogo'

dotenv.config()

/**
 * Mede como os produtos se distribuem entre as categorias. Somente leitura: usa
 * as coleções direto, sem registrar models, para o Mongoose não criar índices.
 *
 *   npm run medir:categorias
 *   npm run medir:categorias -- --exportar amostra.csv
 *
 * O CSV traz só nomes de produto e contagens, sem dados de usuários.
 */

interface Contagem {
  produtos: Set<string>
  itens: number
}

interface NomeMedido {
  codigo: string
  origem: OrigemCategoria
  itens: number
}

const TERMINA_EM_CONECTIVO = /\s(DE|DA|DO|DAS|DOS|COM|SEM|PARA|EM|E)$/i

const normalizarNome = (nome: string) =>
  nome.replace(/\s+/g, ' ').trim().toUpperCase()

const percentual = (parte: number, total: number) =>
  total > 0 ? `${((parte / total) * 100).toFixed(1)}%` : '-'

function somar(mapa: Map<string, Contagem>, chave: string, nome: string) {
  const atual = mapa.get(chave) ?? { produtos: new Set<string>(), itens: 0 }
  atual.produtos.add(nome)
  atual.itens++
  mapa.set(chave, atual)
}

function imprimir(titulo: string, mapa: Map<string, Contagem>, total: number) {
  console.log(`\n${titulo}`)
  const linhas = [...mapa.entries()].sort((a, b) => b[1].itens - a[1].itens)
  for (const [chave, { produtos, itens }] of linhas) {
    console.log(
      `  ${chave.padEnd(32)} ${String(itens).padStart(7)} itens ` +
        `${percentual(itens, total).padStart(7)} ` +
        `${String(produtos.size).padStart(6)} nomes`,
    )
  }
}

function csv(valor: string | number): string {
  const texto = String(valor)
  return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto
}

function lerCaminhoExportacao(): string | null {
  const indice = process.argv.indexOf('--exportar')
  if (indice < 0) return null
  const caminho = process.argv[indice + 1]
  if (!caminho) throw new Error('Informe o arquivo: --exportar amostra.csv')
  return caminho
}

async function medirCategorias() {
  const caminhoExportacao = lerCaminhoExportacao()
  const mongoUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/deOlhoNaNota'

  await mongoose.connect(mongoUri)
  const db = mongoose.connection.db
  if (!db) throw new Error('Falha ao obter conexão com o banco de dados.')
  console.log(`Banco: ${db.databaseName} em ${mongoose.connection.host}`)

  // Bases antigas guardam userId e categoria como string; por isso o String().
  const categorias = new Map(
    (await db.collection('categorias').find().toArray()).map((c) => [
      String(c._id),
      c,
    ]),
  )

  const prefixosPorUsuario = new Map<string, PrefixoComCategoria[]>()
  const prefixosPorCategoria = new Map<string, Contagem>()
  let prefixosOrfaos = 0
  let prefixosGenericos = 0
  const prefixos = await db.collection('prefixos').find().toArray()
  for (const p of prefixos) {
    const categoria = categorias.get(String(p.categoria))
    const texto = String(p.prefixo ?? '')
    if (!categoria) prefixosOrfaos++
    if (TERMINA_EM_CONECTIVO.test(texto)) prefixosGenericos++
    somar(prefixosPorCategoria, String(categoria?.codigo ?? '(órfão)'), texto)

    const userId = String(p.userId)
    const doUsuario = prefixosPorUsuario.get(userId) ?? []
    doUsuario.push({ prefixo: texto, categoria })
    prefixosPorUsuario.set(userId, doUsuario)
  }
  for (const [userId, lista] of prefixosPorUsuario) {
    prefixosPorUsuario.set(userId, ordenarPrefixos(lista))
  }

  const donoDaNota = new Map(
    (
      await db
        .collection('notafiscals')
        .find({}, { projection: { userId: 1 } })
        .toArray()
    ).map((n) => [String(n._id), String(n.userId)]),
  )

  const porCategoria = new Map<string, Contagem>()
  const fallbackPorOrigem = new Map<string, Contagem>()
  const nomes = new Map<string, NomeMedido>()
  let totalItens = 0

  const cursor = db
    .collection('produtos')
    .find({}, { projection: { nome: 1, notaFiscal: 1 } })
  for await (const produto of cursor) {
    const nome = normalizarNome(String(produto.nome ?? ''))
    if (!nome) continue
    totalItens++

    const dono = donoDaNota.get(String(produto.notaFiscal)) ?? ''
    const { categoria, origem } = resolverCategoria(
      { nomeOriginal: nome },
      prefixosPorUsuario.get(dono),
    )
    const codigo = categoria.categoriaCodigo

    somar(porCategoria, codigo, nome)
    if (codigo === CODIGO_CATEGORIA_FALLBACK) {
      somar(fallbackPorOrigem, origem, nome)
    }

    const medido = nomes.get(nome)
    if (medido) medido.itens++
    else nomes.set(nome, { codigo, origem, itens: 1 })
  }

  console.log(
    `Itens de nota: ${totalItens} | nomes distintos: ${nomes.size} | prefixos: ${prefixos.length}`,
  )
  imprimir('Itens por categoria', porCategoria, totalItens)
  imprimir(
    `Por que caíram em ${CODIGO_CATEGORIA_FALLBACK} (FALLBACK = nenhuma regra reconheceu)`,
    fallbackPorOrigem,
    porCategoria.get(CODIGO_CATEGORIA_FALLBACK)?.itens ?? 0,
  )
  imprimir('Prefixos por categoria', prefixosPorCategoria, prefixos.length)
  console.log(
    `\nPrefixos sem categoria válida: ${prefixosOrfaos} | terminados em conectivo ("MOLHO DE"): ${prefixosGenericos}`,
  )

  if (caminhoExportacao) {
    const linhas = [...nomes.entries()]
      .sort((a, b) => b[1].itens - a[1].itens)
      .map(([nome, m]) => [nome, m.itens, m.codigo, m.origem, ''])
    const cabecalho = [
      'nome',
      'itens',
      'categoria_atual',
      'origem',
      'categoria_esperada',
    ]
    writeFileSync(
      caminhoExportacao,
      [cabecalho, ...linhas].map((l) => l.map(csv).join(',')).join('\n') + '\n',
      { flag: 'wx' },
    )
    console.log(`\nAmostra gravada em ${caminhoExportacao}`)
  }
}

medirCategorias()
  .catch((error) => {
    console.error('Erro ao medir categorias:', error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
