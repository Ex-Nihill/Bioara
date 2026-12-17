import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';
import { Usuarios, UsuariosSchema } from './schemas/usuarios.schema.js';
import { FavoritosModule } from '../../favoritos/favoritos.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Usuarios.name, schema: UsuariosSchema }]),
    FavoritosModule,
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService]
})
export class UsuariosModule {}
