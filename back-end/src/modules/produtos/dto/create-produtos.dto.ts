
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';

export class CreateProdutoDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  categoria: string;

  @IsNumber()
  @Min(0)
  precoOriginal: number;

  @IsNumber()
  @Min(0)
  preco: number;

  @IsString()
  @IsNotEmpty()
  imagem: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  avaliacao?: number;

  @IsString()
  @IsNotEmpty()
  descricao: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estoque?: number;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
