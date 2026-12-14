
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CarrinhoController } from './carrinho.controller.js';
import { CarrinhoService } from './carrinho.service.js';

import {
  Carrinho,
  CarrinhoSchema,
} from './schema/carrinho.schema.js';

import {
  Produtos,
  ProdutosSchema,
} from '../produtos/schema/produtos.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Carrinho.name, schema: CarrinhoSchema },
      { name: Produtos.name, schema: ProdutosSchema },
    ]),
  ],
  controllers: [CarrinhoController],
  providers: [CarrinhoService],
  exports: [CarrinhoService],
})
export class CarrinhoModule {}
