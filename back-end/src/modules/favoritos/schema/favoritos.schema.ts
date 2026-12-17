import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Produtos } from '../../produtos/schema/produtos.schema.js';
import { Usuarios } from '../../usuarios/usuarios/schemas/usuarios.schema.js';

export type FavoritosDocument = HydratedDocument<Favoritos>;

@Schema({ collection: 'favoritos', timestamps: true })
export class Favoritos {
  @Prop({ type: Types.ObjectId, ref: Usuarios.name, required: true })
  usuario: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Produtos.name, required: true })
  produto: Types.ObjectId;
}

export const FavoritosSchema = SchemaFactory.createForClass(Favoritos);
FavoritosSchema.index({ usuario: 1, produto: 1 }, { unique: true });
