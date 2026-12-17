
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUsuariosDto {

  @ApiProperty({ example: 'Usuário de demonstração' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'usuario@exemplo.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'senha123', minLength: 6 })
  @IsString()
@IsNotEmpty()
@MinLength(6)
senha: string;

  @ApiProperty({ example: 'Rua das Flores, 123' })
  @IsString()
  @IsNotEmpty()
  endereco: string;

  @ApiProperty({ example: '00000-000' })
  @IsString()
  @IsNotEmpty()
  cep: string;

  @ApiProperty({ example: '00000000000' })
  @IsString()
  @IsNotEmpty()
  cpf: string;

  @ApiPropertyOptional({ example: '11999999999' })
  @IsOptional()
  @IsString()
  telefone?: string;
}
