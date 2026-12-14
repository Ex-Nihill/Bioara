import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PedidosController } from './pedidos.controller.js';
import { PedidosService } from './pedidos.service.js';

import {
  Pedidos,
  PedidosSchema,
} from './schema/pedidos.schema.js';

import {
  Carrinho,
  CarrinhoSchema,
} from '../../carrinho/schema/carrinho.schema.js';

import {
  Produtos,
  ProdutosSchema,
} from '../../produtos/schema/produtos.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Pedidos.name, schema: PedidosSchema },
      { name: Carrinho.name, schema: CarrinhoSchema },
      { name: Produtos.name, schema: ProdutosSchema },
    ]),
  ],
  controllers: [PedidosController],
  providers: [PedidosService],
  exports: [PedidosService],
})
export class PedidosModule {}
