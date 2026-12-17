
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Produtos, ProdutosSchema } from './schema/produtos.schema.js';
import { ProdutosService } from './produtos.service.js';
import { ProdutosController } from './produtos.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Produtos.name, schema: ProdutosSchema },
    ]),
  ],
  controllers: [ProdutosController],
  providers: [ProdutosService],
  exports: [ProdutosService],
})
export class ProdutosModule {}
