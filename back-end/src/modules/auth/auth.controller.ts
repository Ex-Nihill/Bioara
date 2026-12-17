
import {
  Controller,
  Post,
  Body,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { LoginUsuariosDto } from '../usuarios/usuarios/dto/login-usuarios.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Autenticar um usuário' })
  login(@Body() dadosLogin: LoginUsuariosDto) {
    return this.authService.login(dadosLogin);
  }
}
