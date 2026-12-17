import { Body, Controller, Get, Post, Param, Patch } from '@nestjs/common';

import { UsuariosService } from './usuarios.service.js';
import { CreateUsuariosDto } from './dto/create-usuarios.dto.js';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto.js';
import { FavoritosService } from '../../favoritos/favoritos.service.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Usuários')
@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly favoritosService: FavoritosService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar um usuário' })
  criar(@Body() dadosUsuario: CreateUsuariosDto) {
    return this.usuariosService.create(dadosUsuario);
  }

  @Get()
  @ApiOperation({ summary: 'Listar usuários' })
  listar() {
    return this.usuariosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um usuário por ID' })
  buscarPorId(@Param('id') id: string) {
    return this.usuariosService.findOne(id);
  }

  // ATUALIZAR USUÁRIO
  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um usuário' })
  atualizar(@Param('id') id: string, @Body() dadosUsuario: UpdateUsuariosDto) {
    return this.usuariosService.update(id, dadosUsuario);
  }
  @Patch(':id/favoritos/:produtoId')
  @ApiOperation({ summary: 'Alternar favorito (rota de compatibilidade)' })
  alternarFavoritos(
    @Param('id') usuarioId: string,
    @Param('produtoId') produtoId: string,
  ) {
    return this.favoritosService.toggle(usuarioId, produtoId);
  }

  @Get(':id/favoritos')
  @ApiOperation({ summary: 'Listar favoritos (rota de compatibilidade)' })
  buscarFavoritos(@Param('id') id: string) {
    return this.favoritosService.findByUsuario(id);
  }
}
