
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from '@nestjs/common';

import { PedidosService } from './pedidos.service.js';

@Controller('pedidos')
export class PedidosController {
  constructor(
    private readonly pedidosService: PedidosService,
  ) {}

  @Post(':usuarioId')
  criarPedido(
    @Param('usuarioId') usuarioId: string,
    @Body()
    dados: {
      enderecoEntrega: string;
      formaPagamento: string;
    },
  ) {
    return this.pedidosService.criarPedido(
      usuarioId,
      dados,
    );
  }

  @Get(':usuarioId')
  listarPedidos(
    @Param('usuarioId') usuarioId: string,
  ) {
    return this.pedidosService.listarPedidos(usuarioId);
  }

  @Get('detalhes/:pedidoId')
  buscarPedido(
    @Param('pedidoId') pedidoId: string,
  ) {
    return this.pedidosService.buscarPedido(pedidoId);
  }

  @Patch(':pedidoId/status')
  atualizarStatus(
    @Param('pedidoId') pedidoId: string,
    @Body() dados: { status: string },
  ) {
    return this.pedidosService.atualizarStatus(
      pedidoId,
      dados.status,
    );
  }

  @Delete(':pedidoId')
  cancelarPedido(
    @Param('pedidoId') pedidoId: string,
  ) {
    return this.pedidosService.cancelarPedido(pedidoId);
  }
}
