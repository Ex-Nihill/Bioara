import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePedidosDto {
  @ApiProperty({ example: 'Rua das Flores, 123 - Centro' })
  @IsString()
  @IsNotEmpty()
  enderecoEntrega: string;

  @ApiProperty({ example: 'cartao' })
  @IsString()
  @IsNotEmpty()
  formaPagamento: string;
}