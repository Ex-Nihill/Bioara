import { PartialType } from '@nestjs/mapped-types';
import { OmitType } from '@nestjs/mapped-types';
import { CreateProdutoDto } from './create-produtos.dto.js';

export class UpdateProdutoDto extends PartialType(
  OmitType(CreateProdutoDto, ['estoque'] as const),
) {}