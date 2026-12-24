import { Injectable, OnModuleInit, Logger } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Categoria } from './schemas/categoria.schema'
import { CATEGORIAS_CATALOGO } from './categorias.catalogo'

const CODIGO_CHAVE_DUPLICADA = 11000

@Injectable()
export class CategoriaSeed implements OnModuleInit {
  private readonly logger = new Logger(CategoriaSeed.name)

  constructor(
    @InjectModel(Categoria.name)
    private categoriaModel: Model<Categoria>,
  ) {}

  async onModuleInit() {
    await this.seed()
  }

  /** Cria as categorias que faltam e atualiza as existentes pelo catálogo. */
  async seed() {
    this.logger.log('Iniciando seed de categorias...')

    try {
      const resultado = await this.categoriaModel.bulkWrite(
        CATEGORIAS_CATALOGO.map(({ codigo, ...dados }) => ({
          updateOne: {
            filter: { codigo },
            update: { $set: dados },
            upsert: true,
          },
        })),
        // Sem timestamps: atualizar `updatedAt` regravaria as categorias toda vez
        // que a API sobe, mesmo sem nenhuma mudança no catálogo.
        { ordered: false, timestamps: false },
      )
      this.logger.log(
        `Seed concluído: ${resultado.upsertedCount} categorias adicionadas, ` +
          `${resultado.modifiedCount} atualizadas`,
      )
    } catch (error) {
      // Duas instâncias subindo juntas tentam criar a mesma categoria. A outra
      // já criou, então não há o que corrigir.
      const { code } = error as { code?: number }
      if (code !== CODIGO_CHAVE_DUPLICADA) throw error
      this.logger.warn('Seed de categorias já em andamento em outra instância')
    }
  }
}
