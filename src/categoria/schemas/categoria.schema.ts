import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

@Schema({ timestamps: true })
export class Categoria extends Document {
  @Prop({ required: true, unique: true })
  codigo: string

  @Prop({ required: true })
  nome: string

  @Prop()
  descricao: string

  @Prop()
  icone: string

  @Prop()
  cor: string

  @Prop()
  emoji?: string

  /** Posição no trajeto padrão do mercado. */
  @Prop()
  ordemPadrao?: number

  /** Código da categoria-pai. Ausente nas categorias principais. */
  @Prop({ index: true })
  categoriaPai?: string
}

export const CategoriaSchema = SchemaFactory.createForClass(Categoria)
