
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PedidosDocument = HydratedDocument<Pedidos>;

@Schema({ _id: false })
export class ItemPedido {
  @Prop({
    type: Types.ObjectId,
    ref: 'Produtos',
    required: true,
  })
  produto: Types.ObjectId;

  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, min: 0 })
  preco: number;

  @Prop({ required: true, min: 1 })
  quantidade: number;

  @Prop({ required: true, min: 0 })
  subtotal: number;
}

export const ItemPedidoSchema =
  SchemaFactory.createForClass(ItemPedido);

@Schema({ collection: 'pedidos', timestamps: true })
export class Pedidos {
  @Prop({
    type: Types.ObjectId,
    ref: 'Usuarios',
    required: true,
  })
  usuario: Types.ObjectId;

  @Prop({
    type: [ItemPedidoSchema],
    required: true,
  })
  itens: ItemPedido[];

  @Prop({ required: true, min: 0 })
  valorTotal: number;

  @Prop({ required: true, trim: true })
  enderecoEntrega: string;

  @Prop({
    required: true,
    enum: ['pendente', 'confirmado', 'enviado', 'entregue', 'cancelado'],
    default: 'pendente',
  })
  status: string;

  @Prop({ required: true, trim: true })
  formaPagamento: string;
}

export const PedidosSchema =
  SchemaFactory.createForClass(Pedidos);
