import { Body, Controller, Get, Post } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  criar(@Body() dadosUsuario: any) {
    return this.usuariosService.create(dadosUsuario);
  }

  @Get()
  listar() {
    return this.usuariosService.findAll();
  }
}
