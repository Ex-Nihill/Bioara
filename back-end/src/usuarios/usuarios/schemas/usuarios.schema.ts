import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type UsuariosDocument = HydratedDocument<Usuarios>;

@Schema({ collection: 'usuarios', timestamps: true })
export class Usuarios extends Document {
     @Prop({ required: true, unique: true, trim: true })
  cpf: string;

  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, min: 0 })
  idade: number;
}

export const UsuariosSchema = SchemaFactory.createForClass(Usuarios);