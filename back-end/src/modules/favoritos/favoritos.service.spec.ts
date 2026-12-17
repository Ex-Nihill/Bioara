import { BadRequestException, ConflictException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { CreateFavoritoDto } from './dto/create-favorito.dto.js';
import { Favoritos } from './schema/favoritos.schema.js';
import { FavoritosService } from './favoritos.service.js';
import { Produtos } from '../produtos/schema/produtos.schema.js';
import { Usuarios } from '../usuarios/usuarios/schemas/usuarios.schema.js';

function createQuery(result: unknown) {
  return {
    exec: vi.fn().mockResolvedValue(result),
    populate: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
  };
}

describe('FavoritosService', () => {
  const usuarioId = new Types.ObjectId();
  const produtoId = new Types.ObjectId();
  const usuario = { _id: usuarioId, favoritos: [] };
  const produto = { _id: produtoId };

  function createService(favoritosModelOverrides: Record<string, unknown> = {}) {
    const favoritosModel = {
      findOne: vi.fn(() => createQuery(null)),
      create: vi.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
      findById: vi.fn(() => createQuery({ produto })),
      find: vi.fn(() => createQuery([])),
      updateOne: vi.fn(() => createQuery({ acknowledged: true })),
      findOneAndDelete: vi.fn(() => createQuery(null)),
      findByIdAndUpdate: vi.fn(() => createQuery({ produto })),
      findByIdAndDelete: vi.fn(() => createQuery({ _id: new Types.ObjectId() })),
      ...favoritosModelOverrides,
    } as unknown as Model<Favoritos>;
    const usuariosModel = {
      findById: vi.fn(() => createQuery(usuario)),
      updateOne: vi.fn(() => createQuery({ acknowledged: true })),
    } as unknown as Model<Usuarios>;
    const produtosModel = {
      findById: vi.fn(() => createQuery(produto)),
    } as unknown as Model<Produtos>;

    return {
      service: new FavoritosService(
        favoritosModel,
        usuariosModel,
        produtosModel,
      ),
      favoritosModel,
      usuariosModel,
    };
  }

  it('creates a favorite for an existing user and product', async () => {
    const { service, favoritosModel } = createService();
    const dto: CreateFavoritoDto = {
      usuarioId: usuarioId.toString(),
      produtoId: produtoId.toString(),
    };

    await service.create(dto);

    expect(favoritosModel.create).toHaveBeenCalledWith({
      usuario: usuarioId,
      produto: produtoId,
    });
  });

  it('rejects duplicate favorites', async () => {
    const existing = { _id: new Types.ObjectId() };
    const { service, favoritosModel } = createService({
      findOne: vi.fn(() => createQuery(existing)),
    });

    await expect(
      service.create({
        usuarioId: usuarioId.toString(),
        produtoId: produtoId.toString(),
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(favoritosModel.create).not.toHaveBeenCalled();
  });

  it('migrates embedded user favorites when listing them', async () => {
    const legacyUser = { _id: usuarioId, favoritos: [produtoId] };
    const populatedProduct = { _id: produtoId, nome: 'Sabonete' };
    const { service, favoritosModel, usuariosModel } = createService({
      find: vi.fn(() => createQuery([{ produto: populatedProduct }])),
    });
    vi.mocked(usuariosModel.findById).mockReturnValue(
      createQuery(legacyUser) as never,
    );

    await expect(service.findByUsuario(usuarioId.toString())).resolves.toEqual([
      populatedProduct,
    ]);
    expect(favoritosModel.updateOne).toHaveBeenCalled();
    expect(usuariosModel.updateOne).toHaveBeenCalledWith(
      { _id: usuarioId },
      { $set: { favoritos: [] } },
    );
  });

  it('rejects malformed Mongo IDs', async () => {
    const { service, usuariosModel } = createService();

    await expect(service.findByUsuario('not-an-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(usuariosModel.findById).not.toHaveBeenCalled();
  });
});
