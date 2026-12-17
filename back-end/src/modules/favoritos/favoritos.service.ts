import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { CreateFavoritoDto } from './dto/create-favorito.dto.js';
import { UpdateFavoritoDto } from './dto/update-favorito.dto.js';
import { Favoritos } from './schema/favoritos.schema.js';
import { Produtos } from '../produtos/schema/produtos.schema.js';
import { Usuarios } from '../usuarios/usuarios/schemas/usuarios.schema.js';
import { validarObjectId } from '../../common/validation/validar-object-id.js';

type ProdutoFavorito = Pick<
  Produtos,
  'nome' | 'categoria' | 'preco' | 'imagem' | 'descricao'
> & { _id: Types.ObjectId };

@Injectable()
export class FavoritosService {
  constructor(
    @InjectModel(Favoritos.name)
    private readonly favoritosModel: Model<Favoritos>,
    @InjectModel(Usuarios.name)
    private readonly usuariosModel: Model<Usuarios>,
    @InjectModel(Produtos.name)
    private readonly produtosModel: Model<Produtos>,
  ) {}

  async create(createFavoritoDto: CreateFavoritoDto) {
    const usuario = await this.findUsuario(createFavoritoDto.usuarioId);
    const produto = await this.findProduto(createFavoritoDto.produtoId);
    return this.createRecord(usuario._id, produto._id);
  }

  findAll(usuarioId?: string) {
    if (usuarioId) {
      validarObjectId(usuarioId, 'Usuário');
    }

    return this.favoritosModel
      .find(usuarioId ? { usuario: usuarioId } : {})
      .populate('produto', 'nome categoria preco imagem descricao')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByUsuario(usuarioId: string) {
    const usuario = await this.findUsuario(usuarioId);
    const favoritos = await this.favoritosModel
      .find({ usuario: usuario._id })
      .populate<{ produto: ProdutoFavorito | null }>(
        'produto',
        'nome categoria preco imagem descricao',
      )
      .exec();

    return favoritos.flatMap((favorito) =>
      favorito.produto ? [favorito.produto] : [],
    );
  }

  async findOne(id: string) {
    validarObjectId(id, 'Favorito');
    const favorito = await this.favoritosModel
      .findById(id)
      .populate('produto', 'nome categoria preco imagem descricao')
      .exec();

    if (!favorito) {
      throw new NotFoundException('Favorito não encontrado.');
    }

    return favorito;
  }

  async update(id: string, updateFavoritoDto: UpdateFavoritoDto) {
    validarObjectId(id, 'Favorito');
    const favoritoExistente = await this.favoritosModel.findById(id).exec();

    if (!favoritoExistente) {
      throw new NotFoundException('Favorito não encontrado.');
    }

    const usuarioId =
      updateFavoritoDto.usuarioId ?? favoritoExistente.usuario.toString();
    const produtoId =
      updateFavoritoDto.produtoId ?? favoritoExistente.produto.toString();
    const usuario = await this.findUsuario(usuarioId);
    const produto = await this.findProduto(produtoId);

    try {
      const favoritoAtualizado = await this.favoritosModel
        .findByIdAndUpdate(
          id,
          { usuario: usuario._id, produto: produto._id },
          { new: true, runValidators: true },
        )
        .populate('produto', 'nome categoria preco imagem descricao')
        .exec();

      if (!favoritoAtualizado) {
        throw new NotFoundException('Favorito não encontrado.');
      }

      return favoritoAtualizado;
    } catch (erro) {
      if (this.isDuplicateKeyError(erro)) {
        throw new ConflictException('Este produto já está nos favoritos.');
      }

      throw erro;
    }
  }

  async remove(id: string) {
    validarObjectId(id, 'Favorito');
    const favoritoRemovido = await this.favoritosModel
      .findByIdAndDelete(id)
      .exec();

    if (!favoritoRemovido) {
      throw new NotFoundException('Favorito não encontrado.');
    }

    return { mensagem: 'Favorito removido com sucesso.' };
  }

  async removeByUsuarioAndProduto(usuarioId: string, produtoId: string) {
    const usuario = await this.findUsuario(usuarioId);
    const produto = await this.findProduto(produtoId);
    const favoritoRemovido = await this.favoritosModel
      .findOneAndDelete({ usuario: usuario._id, produto: produto._id })
      .exec();

    if (!favoritoRemovido) {
      throw new NotFoundException('Favorito não encontrado.');
    }

    return this.findByUsuario(usuarioId);
  }

  async toggle(usuarioId: string, produtoId: string) {
    const usuario = await this.findUsuario(usuarioId);
    const produto = await this.findProduto(produtoId);
    const favoritoExistente = await this.favoritosModel
      .findOneAndDelete({ usuario: usuario._id, produto: produto._id })
      .exec();

    if (!favoritoExistente) {
      await this.createRecord(usuario._id, produto._id);
    }

    return this.findByUsuario(usuarioId);
  }

  private async findUsuario(id: string) {
    validarObjectId(id, 'Usuário');
    const usuario = await this.usuariosModel
      .findById(id)
      .select('favoritos')
      .exec();

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.migrarFavoritosLegados(usuario);
    return usuario;
  }

  private async findProduto(id: string) {
    validarObjectId(id, 'Produto');
    const produto = await this.produtosModel.findById(id).exec();

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }

  private async createRecord(
    usuarioId: Types.ObjectId,
    produtoId: Types.ObjectId,
  ) {
    const existente = await this.favoritosModel
      .findOne({ usuario: usuarioId, produto: produtoId })
      .exec();

    if (existente) {
      throw new ConflictException('Este produto já está nos favoritos.');
    }

    try {
      const favorito = await this.favoritosModel.create({
        usuario: usuarioId,
        produto: produtoId,
      });

      return this.favoritosModel
        .findById(favorito._id)
        .populate('produto', 'nome categoria preco imagem descricao')
        .exec();
    } catch (erro) {
      if (this.isDuplicateKeyError(erro)) {
        throw new ConflictException('Este produto já está nos favoritos.');
      }

      throw erro;
    }
  }

  private async migrarFavoritosLegados(usuario: HydratedDocument<Usuarios>) {
    const produtoIds = [
      ...new Set((usuario.favoritos ?? []).map((id) => id.toString())),
    ];

    if (produtoIds.length === 0) {
      return;
    }

    for (const produtoId of produtoIds) {
      await this.favoritosModel
        .updateOne(
          {
            usuario: usuario._id,
            produto: new Types.ObjectId(produtoId),
          },
          {
            $setOnInsert: {
              usuario: usuario._id,
              produto: new Types.ObjectId(produtoId),
            },
          },
          { upsert: true },
        )
        .exec();
    }

    await this.usuariosModel
      .updateOne({ _id: usuario._id }, { $set: { favoritos: [] } })
      .exec();
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    );
  }
}
