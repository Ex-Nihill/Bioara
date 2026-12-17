import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

const statusPermitidos = [
  'pendente',
  'confirmado',
  'enviado',
  'entregue',
  'cancelado',
] as const;

export class UpdatePedidosDto {
  @ApiProperty({ enum: statusPermitidos, example: 'confirmado' })
  @IsIn(statusPermitidos)
  status: (typeof statusPermitidos)[number];
}