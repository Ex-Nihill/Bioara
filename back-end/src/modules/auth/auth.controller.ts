
import {
  Controller,
  Post,
  Body,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { LoginUsuariosDto } from '../usuarios/usuarios/dto/login-usuarios.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dadosLogin: LoginUsuariosDto) {
    return this.authService.login(dadosLogin);
  }
}
