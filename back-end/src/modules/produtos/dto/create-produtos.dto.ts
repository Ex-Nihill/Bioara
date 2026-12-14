
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  Min,
  Max,
  IsUrl,
} from 'class-validator';

export class CreateProdutoDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  categoria: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precoOriginal: number;

 @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  preco: number;

  @IsString()
  @IsNotEmpty()
  @IsUrl()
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
