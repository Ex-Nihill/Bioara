import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Pedidos } from './schema/pedidos.schema.js';
import { Carrinho } from '../../carrinho/schema/carrinho.schema.js';
import { Produtos } from '../../produtos/schema/produtos.schema.js';

@Injectable()
export class PedidosService {
  constructor(
    @InjectModel(Pedidos.name)
    private pedidosModel: Model<Pedidos>,

    @InjectModel(Carrinho.name)
    private carrinhoModel: Model<Carrinho>,

    @InjectModel(Produtos.name)
    private produtoModel: Model<Produtos>,
  ) {}

  private validarId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID inválido.');
    }
  }

  async criarPedido(
    usuarioId: string,
    dados: {
      enderecoEntrega: string;
      formaPagamento: string;
    },
  ) {
    const session = await this.pedidosModel.db.startSession();

    session.startTransaction();

    try {
      this.validarId(usuarioId);

      if (!dados.enderecoEntrega?.trim()) {
        throw new BadRequestException('O endereço de entrega é obrigatório.');
      }

      if (!dados.formaPagamento?.trim()) {
        throw new BadRequestException('A forma de pagamento é obrigatória.');
      }

      const carrinho = await this.carrinhoModel
        .findOne({ usuario: usuarioId })
        .session(session)
        .exec();

      if (!carrinho || carrinho.itens.length === 0) {
        throw new BadRequestException('O carrinho está vazio.');
      }

      const itens = [];

      for (const item of carrinho.itens) {
        const produto = await this.produtoModel
          .findById(item.produto)
          .session(session)
          .exec();

        if (!produto || !produto.ativo) {
          throw new NotFoundException(
            'Um dos produtos do carrinho não está disponível.',
          );
        }

        if (item.quantidade > produto.estoque) {
          throw new BadRequestException(
            `Estoque insuficiente para o produto ${produto.nome}.`,
          );
        }

        const produtoAtualizado = await this.produtoModel
          .findOneAndUpdate(
            {
              _id: produto._id,
              estoque: { $gte: item.quantidade },
            },
            {
              $inc: { estoque: -item.quantidade },
            },
            { new: true, session },
          )
          .exec();

        if (!produtoAtualizado) {
          throw new BadRequestException(
            `Estoque insuficiente para o produto ${produto.nome}.`,
          );
        }

        const subtotal = Math.round(item.preco * item.quantidade * 100) / 100;

        itens.push({
          produto: item.produto,
          nome: produto.nome,
          preco: item.preco,
          quantidade: item.quantidade,
          subtotal,
        });
      }

      const valorTotal =
        Math.round(
          itens.reduce((total, item) => total + item.subtotal, 0) * 100,
        ) / 100;

      const pedido = new this.pedidosModel({
  usuario: usuarioId,
  itens,
  valorTotal,
  enderecoEntrega: dados.enderecoEntrega.trim(),
  formaPagamento: dados.formaPagamento.trim(),
  status: 'pendente',
});

await pedido.save({ session });

      carrinho.itens = [];
      carrinho.valorTotal = 0;

      await carrinho.save({ session });

      // Confirma todas as operações da compra.
      await session.commitTransaction();

      return pedido;
    } catch (erro) {
      // Desfaz as alterações se alguma operação falhar.
      await session.abortTransaction();
      throw erro;
    } finally {
      // Encerra a sessão, independentemente do resultado.
      await session.endSession();
    }
  }

  async listarPedidos(usuarioId: string) {
    this.validarId(usuarioId);

    return await this.pedidosModel
      .find({ usuario: usuarioId })
      .populate({
        path: 'itens.produto',
        select: 'imagem descricao',
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  async buscarPedido(pedidoId: string) {
    this.validarId(pedidoId);

    const pedido = await this.pedidosModel.findById(pedidoId).exec();

    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    return pedido;
  }

  async atualizarStatus(pedidoId: string, status: string) {
    this.validarId(pedidoId);

    const statusPermitidos = [
      'pendente',
      'confirmado',
      'enviado',
      'entregue',
      'cancelado',
    ];

    if (!statusPermitidos.includes(status)) {
      throw new BadRequestException('Status inválido.');
    }

    const pedido = await this.pedidosModel
      .findByIdAndUpdate(
        pedidoId,
        { status },
        { new: true, runValidators: true },
      )
      .exec();

    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    return pedido;
  }

  async cancelarPedido(pedidoId: string) {
    this.validarId(pedidoId);

    const pedido = await this.pedidosModel.findById(pedidoId).exec();

    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    if (pedido.status !== 'pendente') {
      throw new BadRequestException(
        'Somente pedidos pendentes podem ser cancelados.',
      );
    }

    pedido.status = 'cancelado';

    return await pedido.save();
  }
}
