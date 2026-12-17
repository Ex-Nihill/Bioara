import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';

export function validarObjectId(id: string, tipo = 'ID'): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new BadRequestException(`${tipo} inválido.`);
  }
}
