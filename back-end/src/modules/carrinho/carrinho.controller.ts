
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CarrinhoService } from './carrinho.service.js';
import { CreateCarrinhoDto } from './dto/create-carrinho.dto.js';
import { UpdateCarrinhoDto } from './dto/update-carrinho.dto.js';

@ApiTags('Carrinho')
@Controller('carrinho')
export class CarrinhoController {
  constructor(
    private readonly carrinhoService: CarrinhoService,
  ) {}

  // Consultar carrinho do usuário
  @Get(':usuarioId')
  @ApiOperation({ summary: 'Consultar o carrinho de um usuário' })
  buscarCarrinho(@Param('usuarioId') usuarioId: string) {
    return this.carrinhoService.buscarCarrinho(usuarioId);
  }

  // Adicionar produto
  @Post(':usuarioId/itens')
  @ApiOperation({ summary: 'Adicionar um produto ao carrinho' })
  @ApiBody({ type: CreateCarrinhoDto })
  adicionarProduto(
    @Param('usuarioId') usuarioId: string,
    @Body() dados: CreateCarrinhoDto,
  ) {
    return this.carrinhoService.adicionarProduto(
      usuarioId,
      dados.produtoId,
      dados.quantidade ?? 1,
    );
  }

  // Atualizar quantidade
  @Patch(':usuarioId/itens/:produtoId')
  @ApiOperation({ summary: 'Atualizar a quantidade de um produto no carrinho' })
  @ApiBody({ type: UpdateCarrinhoDto })
  atualizarQuantidade(
    @Param('usuarioId') usuarioId: string,
    @Param('produtoId') produtoId: string,
    @Body() dados: UpdateCarrinhoDto,
  ) {
    return this.carrinhoService.atualizarQuantidade(
      usuarioId,
      produtoId,
      dados.quantidade,
    );
  }

  // Remover produto
  @Delete(':usuarioId/itens/:produtoId')
  @ApiOperation({ summary: 'Remover um produto do carrinho' })
  removerProduto(
    @Param('usuarioId') usuarioId: string,
    @Param('produtoId') produtoId: string,
  ) {
    return this.carrinhoService.removerProduto(
      usuarioId,
      produtoId,
    );
  }

  // Limpar carrinho
  @Delete(':usuarioId')
  @ApiOperation({ summary: 'Esvaziar o carrinho de um usuário' })
  limparCarrinho(@Param('usuarioId') usuarioId: string) {
    return this.carrinhoService.limparCarrinho(usuarioId);
  }
}
