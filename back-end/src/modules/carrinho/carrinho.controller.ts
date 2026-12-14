
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from '@nestjs/common';

import { CarrinhoService } from './carrinho.service.js';

@Controller('carrinho')
export class CarrinhoController {
  constructor(
    private readonly carrinhoService: CarrinhoService,
  ) {}

  // Consultar carrinho do usuário
  @Get(':usuarioId')
  buscarCarrinho(@Param('usuarioId') usuarioId: string) {
    return this.carrinhoService.buscarCarrinho(usuarioId);
  }

  // Adicionar produto
  @Post(':usuarioId/itens')
  adicionarProduto(
    @Param('usuarioId') usuarioId: string,
    @Body() dados: { produtoId: string; quantidade?: number },
  ) {
    return this.carrinhoService.adicionarProduto(
      usuarioId,
      dados.produtoId,
      dados.quantidade ?? 1,
    );
  }

  // Atualizar quantidade
  @Patch(':usuarioId/itens/:produtoId')
  atualizarQuantidade(
    @Param('usuarioId') usuarioId: string,
    @Param('produtoId') produtoId: string,
    @Body() dados: { quantidade: number },
  ) {
    return this.carrinhoService.atualizarQuantidade(
      usuarioId,
      produtoId,
      dados.quantidade,
    );
  }

  // Remover produto
  @Delete(':usuarioId/itens/:produtoId')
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
  limparCarrinho(@Param('usuarioId') usuarioId: string) {
    return this.carrinhoService.limparCarrinho(usuarioId);
  }
}
