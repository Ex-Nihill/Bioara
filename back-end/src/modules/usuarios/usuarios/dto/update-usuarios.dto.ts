import { PartialType } from '@nestjs/swagger';
import { CreateUsuariosDto } from './create-usuarios.dto.js';

export class UpdateUsuariosDto extends PartialType(CreateUsuariosDto) {}