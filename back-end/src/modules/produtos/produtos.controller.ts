
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';

import { ProdutosService } from './produtos.service.js';
import { CreateProdutoDto } from './dto/create-produtos.dto.js';
import { UpdateProdutoDto } from './dto/update-produtos.dto.js';

@Controller('produtos')
export class ProdutosController {
  constructor(
    private readonly produtosService: ProdutosService,
  ) {}

  @Post()
  create(@Body() dadosProduto: CreateProdutoDto) {
    return this.produtosService.create(dadosProduto);
  }

  @Get()
  findAll() {
    return this.produtosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.produtosService.findOne(id);
  }

@Patch(':id')
update(
  @Param('id') id: string,
  @Body() dadosProduto: UpdateProdutoDto,
) {
  return this.produtosService.update(id, dadosProduto);
}

@Delete(':id')
remover(@Param('id') id: string) {
  return this.produtosService.remover(id);
}

}
