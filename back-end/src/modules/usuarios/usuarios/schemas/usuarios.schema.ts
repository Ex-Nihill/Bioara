import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Produtos } from '../../../produtos/schema/produtos.schema.js';

export type UsuariosDocument = HydratedDocument<Usuarios>;

@Schema({ collection: 'usuarios', timestamps: true })
export class Usuarios {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({
    required: true,
    select: false,
  })
  senha: string;

  @Prop({ required: true, trim: true })
  endereco: string;

  @Prop({ required: true, trim: true })
  cep: string;

  // Mantido apenas para migrar favoritos antigos para a coleção própria.
  @Prop({
    type: [{ type: Types.ObjectId, ref: Produtos.name }],
    default: [],
  })
  favoritos: Types.ObjectId[];

  @Prop({
    required: true,
    unique: true,
    trim: true,
  })
  cpf: string;

  @Prop({ required: false, trim: true })
  telefone?: string;
}

export const UsuariosSchema = SchemaFactory.createForClass(Usuarios);
