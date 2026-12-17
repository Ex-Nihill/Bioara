
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
} from '@nestjs/common';

import { ProdutosService } from './produtos.service.js';
import { CreateProdutoDto } from './dto/create-produtos.dto.js';
import { UpdateProdutoDto } from './dto/update-produtos.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Produtos')
@Controller('produtos')
export class ProdutosController {
  constructor(
    private readonly produtosService: ProdutosService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar um produto' })
  create(@Body() dadosProduto: CreateProdutoDto) {
    return this.produtosService.create(dadosProduto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar produtos' })
  findAll() {
    return this.produtosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um produto por ID' })
  findOne(@Param('id') id: string) {
    return this.produtosService.findOne(id);
  }

@Patch(':id')
@ApiOperation({ summary: 'Atualizar um produto' })
update(
  @Param('id') id: string,
  @Body() dadosProduto: UpdateProdutoDto,
) {
  return this.produtosService.update(id, dadosProduto);
}

}
