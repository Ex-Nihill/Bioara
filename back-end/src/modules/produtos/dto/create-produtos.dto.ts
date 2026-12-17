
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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProdutoDto {
  @ApiProperty({ example: 'Sabonete natural' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'Sabonete' })
  @IsString()
  @IsNotEmpty()
  categoria: string;

  @ApiProperty({ example: 25.9, minimum: 0, maximum: 999999.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precoOriginal: number;

  @ApiProperty({ example: 19.9, minimum: 0, maximum: 999999.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  preco: number;

  @ApiProperty({ example: 'https://example.com/produto.jpg' })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  imagem: string;

  @ApiPropertyOptional({ example: 4.5, minimum: 0, maximum: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  avaliacao?: number;

  @ApiProperty({ example: 'Sabonete artesanal com ingredientes naturais.' })
  @IsString()
  @IsNotEmpty()
  descricao: string;

  @ApiPropertyOptional({ example: 30, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  estoque?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
