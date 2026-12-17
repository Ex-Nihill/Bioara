import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FavoritosService } from './favoritos.service.js';
import { FavoritosController } from './favoritos.controller.js';
import { Favoritos, FavoritosSchema } from './schema/favoritos.schema.js';
import { Produtos, ProdutosSchema } from '../produtos/schema/produtos.schema.js';
import {
  Usuarios,
  UsuariosSchema,
} from '../usuarios/usuarios/schemas/usuarios.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Favoritos.name, schema: FavoritosSchema },
      { name: Usuarios.name, schema: UsuariosSchema },
      { name: Produtos.name, schema: ProdutosSchema },
    ]),
  ],
  controllers: [FavoritosController],
  providers: [FavoritosService],
  exports: [FavoritosService],
})
export class FavoritosModule {}
