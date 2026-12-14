import { Body, Controller, Get, Post, Param, Patch } from '@nestjs/common';

import { UsuariosService } from './usuarios.service.js';
import { CreateUsuariosDto } from './dto/create-usuarios.dto.js';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto.js';
import { get } from 'node:http';
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  criar(@Body() dadosUsuario: CreateUsuariosDto) {
    return this.usuariosService.create(dadosUsuario);
  }

  @Get()
  listar() {
    return this.usuariosService.findAll();
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.usuariosService.findOne(id);
  }

  // ATUALIZAR USUÁRIO
  @Patch(':id')
  atualizar(@Param('id') id: string, @Body() dadosUsuario: UpdateUsuariosDto) {
    return this.usuariosService.update(id, dadosUsuario);
  }
  @Patch('alternar-favoritos/:produtoId/:usuarioId')
  alternarFavoritos(
    @Param('produtoId') produtoId: string,
    @Param('usuarioId') usuaroId: string,
  ) {
    return this.usuariosService.alternarFavorito(produtoId, usuaroId);
  }

  @Get(':id/favoritos')
  buscarFavoritos(@Param('id') id: string){
    return this.usuariosService.buscarFavoritos(id);
  } 
  
}
