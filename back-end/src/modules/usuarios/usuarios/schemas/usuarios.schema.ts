
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type UsuariosDocument = HydratedDocument<Usuarios>;

@Schema({ collection: 'usuarios', timestamps: true })
export class Usuarios extends Document {

  @Prop({
    required: true,
    trim: true
  })
  nome: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  })
  email: string;

 @Prop({
  required: true,
  select: false,
})
senha: string;

  @Prop({
    required: true,
    trim: true
  })
  endereco: string;

  @Prop({
    required: true,
    trim: true
  })
  cep: string;

  @Prop({
    required: true,
    unique: true,
    trim: true
  })
  cpf: string;

  @Prop({
    required: true,
    trim: true
  })
  telefone: string;
}

export const UsuariosSchema =
  SchemaFactory.createForClass(Usuarios);
