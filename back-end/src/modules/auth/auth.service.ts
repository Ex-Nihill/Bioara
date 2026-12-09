
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';

import { UsuariosService } from '../usuarios/usuarios/usuarios.service.js';
import { LoginUsuariosDto } from '../usuarios/usuarios/dto/login-usuarios.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
  ) {}

  async login(dadosLogin: LoginUsuariosDto) {
    const usuario = await this.usuariosService.buscarPorEmail(
      dadosLogin.email,
    );

    if (!usuario) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const senhaValida = await bcrypt.compare(
      dadosLogin.senha,
      usuario.senha,
    );

    if (!senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const { senha: _, ...dadosSeguros } = usuario.toObject();

    return {
      mensagem: 'Login realizado com sucesso.',
      usuario: dadosSeguros,
    };
  }
}
