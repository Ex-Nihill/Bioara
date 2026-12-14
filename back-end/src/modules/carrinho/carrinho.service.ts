
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Carrinho } from './schema/carrinho.schema.js';
import { Produtos } from '../produtos/schema/produtos.schema.js';

@Injectable()
export class CarrinhoService {
  constructor(
    @InjectModel(Carrinho.name)
    private carrinhoModel: Model<Carrinho>,

    @InjectModel(Produtos.name)
    private produtoModel: Model<Produtos>,
  ) {}

  // Valida o ID recebido
  private validarId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID inválido.');
    }
  }

  // Localiza ou cria o carrinho do usuário
  private async obterOuCriarCarrinho(usuarioId: string) {
    this.validarId(usuarioId);

    let carrinho = await this.carrinhoModel
      .findOne({ usuario: usuarioId })
      .exec();

    if (!carrinho) {
      carrinho = await this.carrinhoModel.create({
        usuario: usuarioId,
        itens: [],
        valorTotal: 0,
      });
    }

    return carrinho;
  }

  // Calcula o valor total do carrinho
  private calcularTotal(carrinho: Carrinho): number {
    const total = carrinho.itens.reduce(
      (soma, item) => soma + item.quantidade * item.preco,
      0,
    );

    return Math.round(total * 100) / 100;
  }

  // Consulta o carrinho
  async buscarCarrinho(usuarioId: string) {
  const carrinho = await this.obterOuCriarCarrinho(usuarioId);

  return await this.carrinhoModel
    .findById(carrinho._id)
    .populate('itens.produto')
    .exec();
}

  // Adiciona um produto ao carrinho
  async adicionarProduto(
    usuarioId: string,
    produtoId: string,
    quantidade: number = 1,
  ) {
    this.validarId(produtoId);

    if (!Number.isInteger(quantidade) || quantidade < 1) {
      throw new BadRequestException(
        'A quantidade deve ser um número inteiro maior que zero.',
      );
    }

    const produto = await this.produtoModel
      .findById(produtoId)
      .exec();

    if (!produto || !produto.ativo) {
      throw new NotFoundException(
        'Produto não encontrado ou indisponível.',
      );
    }

    const carrinho = await this.obterOuCriarCarrinho(usuarioId);

    const itemExistente = carrinho.itens.find(
      (item) => item.produto.toString() === produtoId,
    );

    const novaQuantidade = itemExistente
      ? itemExistente.quantidade + quantidade
      : quantidade;

    if (novaQuantidade > produto.estoque) {
      throw new BadRequestException(
        'Quantidade solicitada maior que o estoque disponível.',
      );
    }

    if (itemExistente) {
      itemExistente.quantidade = novaQuantidade;
      itemExistente.preco = produto.preco;
    } else {
      carrinho.itens.push({
        produto: produto._id as Types.ObjectId,
        quantidade,
        preco: produto.preco,
      });
    }

    carrinho.valorTotal = this.calcularTotal(carrinho);

    return await carrinho.save();
  }

  // Atualiza a quantidade de um produto
  async atualizarQuantidade(
    usuarioId: string,
    produtoId: string,
    quantidade: number,
  ) {
    this.validarId(produtoId);

    if (!Number.isInteger(quantidade) || quantidade < 1) {
      throw new BadRequestException(
        'A quantidade deve ser um número inteiro maior que zero.',
      );
    }

    const carrinho = await this.obterOuCriarCarrinho(usuarioId);

    const item = carrinho.itens.find(
      (produto) => produto.produto.toString() === produtoId,
    );

    if (!item) {
      throw new NotFoundException(
        'Produto não encontrado no carrinho.',
      );
    }

    const produto = await this.produtoModel
      .findById(produtoId)
      .exec();

    if (!produto || !produto.ativo) {
      throw new NotFoundException(
        'Produto não encontrado ou indisponível.',
      );
    }

    if (quantidade > produto.estoque) {
      throw new BadRequestException(
        'Quantidade solicitada maior que o estoque disponível.',
      );
    }

    item.quantidade = quantidade;
    item.preco = produto.preco;

    carrinho.valorTotal = this.calcularTotal(carrinho);

    return await carrinho.save();
  }

  // Remove um produto do carrinho
  async removerProduto(usuarioId: string, produtoId: string) {
    this.validarId(produtoId);

    const carrinho = await this.obterOuCriarCarrinho(usuarioId);

    const tamanhoAnterior = carrinho.itens.length;

    carrinho.itens = carrinho.itens.filter(
      (item) => item.produto.toString() !== produtoId,
    );

    if (carrinho.itens.length === tamanhoAnterior) {
      throw new NotFoundException(
        'Produto não encontrado no carrinho.',
      );
    }

    carrinho.valorTotal = this.calcularTotal(carrinho);

    return await carrinho.save();
  }

  // Esvazia o carrinho
  async limparCarrinho(usuarioId: string) {
    const carrinho = await this.obterOuCriarCarrinho(usuarioId);

    carrinho.itens = [];
    carrinho.valorTotal = 0;

    return await carrinho.save();
  }
}
