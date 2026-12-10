
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Produtos } from './schema/produtos.schema.js';
import { CreateProdutoDto } from './dto/create-produtos.dto.js';

@Injectable()
export class ProdutosService {
  constructor(
    @InjectModel(Produtos.name)
    private produtoModel: Model<Produtos>,
  ) {}

  async create(dadosProduto: CreateProdutoDto) {
    const novoProduto = new this.produtoModel(dadosProduto);
    return await novoProduto.save();
  }

  async findAll() {
    return await this.produtoModel.find().exec();
  }

  async findOne(id: string) {
    const produto = await this.produtoModel.findById(id).exec();

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }
}
