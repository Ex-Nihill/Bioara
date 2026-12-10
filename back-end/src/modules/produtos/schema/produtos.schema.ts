
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProdutosDocument = HydratedDocument<Produtos>;

@Schema({ collection: 'produtos', timestamps: true })
export class Produtos {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, trim: true })
  categoria: string;

  @Prop({ required: true, min: 0 })
  precoOriginal: number;

  @Prop({ required: true, min: 0 })
  preco: number;

  @Prop({ required: true, trim: true })
  imagem: string;

  @Prop({ required: true, min: 0, max: 5, default: 0 })
  avaliacao: number;

  @Prop({ required: true, trim: true })
  descricao: string;

  @Prop({ required: true, min: 0, default: 0 })
  estoque: number;

  @Prop({ default: true })
  ativo: boolean;
}

export const ProdutosSchema = SchemaFactory.createForClass(Produtos);
