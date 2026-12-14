
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CarrinhoDocument = HydratedDocument<Carrinho>;

// Estrutura de cada produto dentro do carrinho
@Schema({ _id: false })
export class ItemCarrinho {
  @Prop({
    type: Types.ObjectId,
    ref: 'Produtos',
    required: true,
  })
  produto: Types.ObjectId;

  @Prop({ required: true, min: 1 })
  quantidade: number;

  @Prop({ required: true, min: 0 })
  preco: number;
}

export const ItemCarrinhoSchema =
  SchemaFactory.createForClass(ItemCarrinho);

// Estrutura principal do carrinho
@Schema({ collection: 'carrinho', timestamps: true })
export class Carrinho {
  @Prop({
    type: Types.ObjectId,
    ref: 'Usuarios',
    required: true,
    unique: true,
  })
  usuario: Types.ObjectId;

  @Prop({
    type: [ItemCarrinhoSchema],
    default: [],
  })
  itens: ItemCarrinho[];

  @Prop({ required: true, min: 0, default: 0 })
  valorTotal: number;
}

export const CarrinhoSchema =
  SchemaFactory.createForClass(Carrinho);
