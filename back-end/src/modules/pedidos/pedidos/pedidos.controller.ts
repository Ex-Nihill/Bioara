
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

import { PedidosService } from './pedidos.service.js';
import { CreatePedidosDto } from './dto/create-pedidos.dto.js';
import { UpdatePedidosDto } from './dto/update-pedidos.dto.js';

@ApiTags('Pedidos')
@Controller('pedidos')
export class PedidosController {
  constructor(
    private readonly pedidosService: PedidosService,
  ) {}

  @Post(':usuarioId')
  @ApiOperation({ summary: 'Criar um pedido a partir do carrinho' })
  @ApiBody({ type: CreatePedidosDto })
  criarPedido(
    @Param('usuarioId') usuarioId: string,
    @Body() dados: CreatePedidosDto,
  ) {
    return this.pedidosService.criarPedido(
      usuarioId,
      dados,
    );
  }

  @Get(':usuarioId')
  @ApiOperation({ summary: 'Listar os pedidos de um usuário' })
  listarPedidos(
    @Param('usuarioId') usuarioId: string,
  ) {
    return this.pedidosService.listarPedidos(usuarioId);
  }

  @Get('detalhes/:pedidoId')
  @ApiOperation({ summary: 'Buscar um pedido por ID' })
  buscarPedido(
    @Param('pedidoId') pedidoId: string,
  ) {
    return this.pedidosService.buscarPedido(pedidoId);
  }

  @Patch(':pedidoId/status')
  @ApiOperation({ summary: 'Atualizar o status de um pedido' })
  @ApiBody({ type: UpdatePedidosDto })
  atualizarStatus(
    @Param('pedidoId') pedidoId: string,
    @Body() dados: UpdatePedidosDto,
  ) {
    return this.pedidosService.atualizarStatus(
      pedidoId,
      dados.status,
    );
  }

  @Delete(':pedidoId')
  @ApiOperation({ summary: 'Cancelar um pedido pendente' })
  cancelarPedido(
    @Param('pedidoId') pedidoId: string,
  ) {
    return this.pedidosService.cancelarPedido(pedidoId);
  }
}
