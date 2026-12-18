
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Produtos } from './schema/produtos.schema.js';
import { CreateProdutoDto } from './dto/create-produtos.dto.js';
import { UpdateProdutoDto } from './dto/update-produtos.dto.js';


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

async update(id: string, dadosProduto: UpdateProdutoDto) {
  const produtoAtualizado = await this.produtoModel
    .findByIdAndUpdate(
      id,
      dadosProduto,
      {
        new: true,
        runValidators: true,
      },
    )
    .exec();

  if (!produtoAtualizado) {
    throw new NotFoundException('Produto não encontrado.');
  }

  return produtoAtualizado;
}


  async findAll() {
  const produtos = await this.produtoModel.find().lean().exec();

  console.log('Quantidade de produtos:', produtos.length);
  console.log('Produtos encontrados:', produtos);

  return produtos;
}

  async findOne(id: string) {
    const produto = await this.produtoModel.findById(id).exec();

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }
async remover(id: string) {
  const produto = await this.produtoModel.findByIdAndDelete(id).exec();

  if (!produto) {
    throw new NotFoundException('Produto não encontrado.');
  }

  return {
    mensagem: 'Produto removido com sucesso!',
    produto,
  };
}

}
