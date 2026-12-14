import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';
import { Usuarios, UsuariosSchema } from './schemas/usuarios.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Usuarios.name, schema: UsuariosSchema }]),
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService]
})
export class UsuariosModule {}
