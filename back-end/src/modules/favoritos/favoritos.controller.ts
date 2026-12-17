import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { FavoritosService } from './favoritos.service.js';
import { CreateFavoritoDto } from './dto/create-favorito.dto.js';
import { UpdateFavoritoDto } from './dto/update-favorito.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Favoritos')
@Controller('favoritos')
export class FavoritosController {
  constructor(private readonly favoritosService: FavoritosService) {}

  @Post()
  @ApiOperation({ summary: 'Adicionar um produto aos favoritos' })
  create(@Body() createFavoritoDto: CreateFavoritoDto) {
    return this.favoritosService.create(createFavoritoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar favoritos, opcionalmente filtrando por usuário' })
  findAll(@Query('usuarioId') usuarioId?: string) {
    return this.favoritosService.findAll(usuarioId);
  }

  @Get('usuario/:usuarioId')
  @ApiOperation({ summary: 'Listar os produtos favoritos de um usuário' })
  findByUsuario(@Param('usuarioId') usuarioId: string) {
    return this.favoritosService.findByUsuario(usuarioId);
  }

  @Delete('usuario/:usuarioId/produto/:produtoId')
  @ApiOperation({ summary: 'Remover um produto dos favoritos do usuário' })
  removeByUsuarioAndProduto(
    @Param('usuarioId') usuarioId: string,
    @Param('produtoId') produtoId: string,
  ) {
    return this.favoritosService.removeByUsuarioAndProduto(
      usuarioId,
      produtoId,
    );
  }

  @Post('alternar/:usuarioId/:produtoId')
  @ApiOperation({ summary: 'Adicionar ou remover um produto dos favoritos' })
  toggle(
    @Param('usuarioId') usuarioId: string,
    @Param('produtoId') produtoId: string,
  ) {
    return this.favoritosService.toggle(usuarioId, produtoId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um favorito por ID' })
  findOne(@Param('id') id: string) {
    return this.favoritosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um registro de favorito' })
  update(@Param('id') id: string, @Body() updateFavoritoDto: UpdateFavoritoDto) {
    return this.favoritosService.update(id, updateFavoritoDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover um registro de favorito' })
  remove(@Param('id') id: string) {
    return this.favoritosService.remove(id);
  }
}
