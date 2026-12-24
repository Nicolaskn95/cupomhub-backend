import * as dotenv from 'dotenv'
import mongoose, { mongo } from 'mongoose'
import { refinarCategoria } from '../categoria/categorizacao.util'
import { CATEGORIAS_CATALOGO } from '../categoria/categorias.catalogo'

dotenv.config()

/**
 * Move os prefixos já cadastrados da categoria-pai para a subcategoria que o
 * texto deles indica ("ARROZ TIO": Mercearia Seca -> Grãos e Cereais). Prefixo
 * genérico demais fica no pai. Nenhum prefixo muda de pai, então os totais dos
 * gráficos financeiros continuam iguais.
 *
 *   npm run migrar:subcategorias                  só simula, não grava nada
 *   npm run migrar:subcategorias -- --aplicar
 *   npm run migrar:subcategorias -- --reverter    simula a volta
 *   npm run migrar:subcategorias -- --reverter --aplicar
 *
 * Pode rodar mais de uma vez. A categoria antiga fica em `categoriaAnterior`.
 */

interface Mudanca {
  prefixo: string
  de: string
  para: string
  operacao: mongo.AnyBulkWriteOperation
}

const TAMANHO_DO_LOTE = 500

async function migrarSubcategorias() {
  const aplicar = process.argv.includes('--aplicar')
  const reverter = process.argv.includes('--reverter')
  const mongoUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/deOlhoNaNota'

  await mongoose.connect(mongoUri)
  const db = mongoose.connection.db
  if (!db) throw new Error('Falha ao obter conexão com o banco de dados.')
  console.log(`Banco: ${db.databaseName} em ${mongoose.connection.host}`)
  console.log(aplicar ? 'Modo: APLICAR' : 'Modo: simulação (nada é gravado)')

  const categorias = await db.collection('categorias').find().toArray()
  const porCodigo = new Map(categorias.map((c) => [String(c.codigo), c]))
  const porId = new Map(categorias.map((c) => [String(c._id), c]))

  const ausentes = CATEGORIAS_CATALOGO.filter((c) => !porCodigo.has(c.codigo))
  if (ausentes.length > 0) {
    throw new Error(
      `Faltam categorias no banco: ${ausentes.map((c) => c.codigo).join(', ')}. ` +
        'Publique a API nova antes: ela cria as subcategorias ao iniciar.',
    )
  }

  const prefixos = db.collection('prefixos')
  const mudancas: Mudanca[] = []
  let total = 0

  for await (const p of prefixos.find()) {
    total++
    const atual = porId.get(String(p.categoria))
    if (!atual) continue
    const texto = String(p.prefixo ?? '')

    if (reverter) {
      const anterior = porId.get(String(p.categoriaAnterior))
      // Se o usuário já levou o prefixo para outro lugar, vale a escolha dele.
      if (!anterior || atual.categoriaPai !== anterior.codigo) continue
      mudancas.push({
        prefixo: texto,
        de: atual.codigo,
        para: anterior.codigo,
        operacao: {
          updateOne: {
            filter: { _id: p._id, categoria: p.categoria },
            update: {
              $set: { categoria: p.categoriaAnterior },
              $unset: { categoriaAnterior: '' },
            },
          },
        },
      })
      continue
    }

    const codigo = refinarCategoria(atual.codigo, [texto])
    if (codigo === atual.codigo) continue
    mudancas.push({
      prefixo: texto,
      de: atual.codigo,
      para: codigo,
      operacao: {
        updateOne: {
          // O filtro pela categoria lida evita desfazer uma troca feita pelo
          // usuário enquanto o script roda.
          filter: { _id: p._id, categoria: p.categoria },
          update: {
            $set: {
              categoria: porCodigo.get(codigo)!._id,
              categoriaAnterior: p.categoria,
            },
          },
        },
      },
    })
  }

  imprimirResumo(mudancas, total)

  if (!aplicar) {
    if (mudancas.length > 0) {
      console.log('\nNada foi gravado. Para gravar, acrescente --aplicar.')
    }
    return
  }

  let gravados = 0
  for (let i = 0; i < mudancas.length; i += TAMANHO_DO_LOTE) {
    const lote = mudancas.slice(i, i + TAMANHO_DO_LOTE).map((m) => m.operacao)
    const resultado = await prefixos.bulkWrite(lote, { ordered: false })
    gravados += resultado.modifiedCount
  }
  console.log(`\nPrefixos gravados: ${gravados} de ${mudancas.length}`)
}

function imprimirResumo(mudancas: Mudanca[], total: number) {
  console.log(`\nPrefixos: ${total} | a mudar: ${mudancas.length}`)

  const grupos = new Map<string, string[]>()
  for (const { de, para, prefixo } of mudancas) {
    const chave = `${de} -> ${para}`
    grupos.set(chave, [...(grupos.get(chave) ?? []), prefixo])
  }
  for (const [chave, textos] of [...grupos].sort(
    (a, b) => b[1].length - a[1].length,
  )) {
    const exemplos = [...new Set(textos)].slice(0, 5).join(', ')
    console.log(`  ${String(textos.length).padStart(6)}  ${chave}`)
    console.log(`          ex.: ${exemplos}`)
  }
}

migrarSubcategorias()
  .catch((error) => {
    console.error('Erro ao migrar subcategorias:', error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
