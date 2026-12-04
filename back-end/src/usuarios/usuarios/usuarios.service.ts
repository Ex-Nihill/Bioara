import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Usuarios} from './schemas/usuarios.schema.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuarios.name) private usuarioModel: Model<Usuarios>,
  ) {}

  async create(dadosUsuario: any) {
    const novoUsuario = new this.usuarioModel(dadosUsuario);
    return novoUsuario.save();
  }

  async findAll() {
    return this.usuarioModel.find().exec();
  }
}
