import { Injectable, OnModuleInit, Logger } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Categoria } from './schemas/categoria.schema'
import { CATEGORIAS_CATALOGO } from './categorias.catalogo'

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

  async seed() {
    this.logger.log('Iniciando seed de categorias...')

    let categoriasAdicionadas = 0
    for (const { codigo, nome, descricao, icone, cor } of CATEGORIAS_CATALOGO) {
      const existe = await this.categoriaModel.findOneAndUpdate({
        codigo,
      })
      if (!existe) {
        await this.categoriaModel.create({
          codigo,
          nome,
          descricao,
          icone,
          cor,
        })
        categoriasAdicionadas++
      }
    }

    this.logger.log(
      `Seed concluído: ${categoriasAdicionadas} categorias adicionadas`,
    )
  }
}
