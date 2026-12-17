import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateProdutoDto } from './create-produtos.dto.js';

export class UpdateProdutoDto extends PartialType(
  OmitType(CreateProdutoDto, ['estoque'] as const),
) {}