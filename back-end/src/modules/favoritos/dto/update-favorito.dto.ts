import { PartialType } from '@nestjs/swagger';
import { CreateFavoritoDto } from './create-favorito.dto.js';

export class UpdateFavoritoDto extends PartialType(CreateFavoritoDto) {}
