import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Usuarios } from './schemas/usuarios.schema.js';
import { CreateUsuariosDto } from './dto/create-usuarios.dto.js';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuarios.name)
    private usuarioModel: Model<Usuarios>,
  ) {}

  // CADASTRO DE USUÁRIO
  async create(dadosUsuario: CreateUsuariosDto) {
    const { email, cpf } = dadosUsuario;

    // Verifica se o e-mail já está cadastrado
    const emailExistente = await this.usuarioModel
      .findOne({ email: email.toLowerCase() })
      .exec();

    if (emailExistente) {
      throw new ConflictException('E-mail já cadastrado.');
    }

    // Verifica se o CPF já está cadastrado
    const cpfExistente = await this.usuarioModel.findOne({ cpf }).exec();

    if (cpfExistente) {
      throw new ConflictException('CPF já cadastrado.');
    }

    // Criptografa a senha antes de salvar
    const senhaHash = await bcrypt.hash(dadosUsuario.senha, 10);

    // Cria e salva o usuário
    const novoUsuario = new this.usuarioModel({
      ...dadosUsuario,
      email: email.toLowerCase(),
      senha: senhaHash,
    });

    const usuarioSalvo = await novoUsuario.save();

    const usuarioSeguro = usuarioSalvo.toObject();

    const { senha: _, ...dadosSeguros } = usuarioSeguro;

    return dadosSeguros;
  }

  // LISTAGEM DE USUÁRIOS
  async findAll() {
    return await this.usuarioModel.find().exec();
  }

  // BUSCAR USUÁRIO POR ID
  async findOne(id: string) {
    const usuario = await this.usuarioModel.findById(id).exec();

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return usuario;
  }

  // ATUALIZAR USUÁRIO
  async update(id: string, dadosUsuario: UpdateUsuariosDto) {
    const usuarioAtualizado = await this.usuarioModel
      .findByIdAndUpdate(id, dadosUsuario, {
        new: true,
        runValidators: true,
      })
      .exec();

    if (!usuarioAtualizado) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return usuarioAtualizado;
  }

  // EXCLUIR USUÁRIO
  async remove(id: string) {
    const usuarioExcluido = await this.usuarioModel
      .findByIdAndDelete(id)
      .exec();

    if (!usuarioExcluido) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return {
      mensagem: 'Usuário excluído com sucesso.',
    };
  }

  // BUSCAR USUÁRIO POR E-MAIL PARA AUTENTICAÇÃO
  async buscarPorEmail(email: string) {
    return await this.usuarioModel
      .findOne({ email: email.toLowerCase() })
      .select('+senha')
      .exec();
  }

 
  // ADICIONAR OU REMOVER FAVORITO
  async alternarFavorito(produtoId: string, usuarioId: string) {
    
    console.log('ID recebido do usuário:', usuarioId);
console.log('ID recebido do produto:', produtoId);

console.log('Usuário válido:', Types.ObjectId.isValid(usuarioId));
console.log('Produto válido:', Types.ObjectId.isValid(produtoId));
    
    
    if (
      !Types.ObjectId.isValid(usuarioId) ||
      !Types.ObjectId.isValid(produtoId)
    ) {
      throw new BadRequestException('ID inválido.');
    }

    const usuario = await this.usuarioModel
      .findById(usuarioId)
      .exec();

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const jaFavoritado = usuario.favoritos.some(
      (id) => id.toString() === produtoId,
    );

    const atualizacao = jaFavoritado
      ? { $pull: { favoritos: new Types.ObjectId(produtoId) } }
      : { $addToSet: { favoritos: new Types.ObjectId(produtoId) } };

    const usuarioAtualizado = await this.usuarioModel
      .findByIdAndUpdate(usuarioId, atualizacao, {
        new: true,
      })
      .populate('favoritos', '_id nome categoria imagem preco descricao')
      .exec();

    return usuarioAtualizado?.favoritos ?? [];
  }

  // BUSCAR FAVORITOS DO USUÁRIO
  async buscarFavoritos(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const usuario = await this.usuarioModel
      .findById(id)
      .populate('favoritos', '_id nome categoria imagem preco descricao')
      .exec();

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return usuario.favoritos;
  }

  async remover(id: string) {
  const usuario = await this.usuarioModel
    .findByIdAndDelete(id)
    .exec();

  if (!usuario) {
    throw new NotFoundException('Usuário não encontrado.');
  }

  return {
    mensagem: 'Usuário removido com sucesso!',
    usuario,
  };
}


}
