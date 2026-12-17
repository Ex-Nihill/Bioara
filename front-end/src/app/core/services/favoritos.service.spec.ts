import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { FavoritosService } from './favoritos.service';
import { ProdutoLoja } from '../models/produto-loja';

describe('FavoritosService', () => {
  let service: FavoritosService;
  let httpTestingController: HttpTestingController;
  const usuarioId = 'usuario-1';
  const produtoA: ProdutoLoja = {
    _id: 'produto-a',
    nome: 'Sabonete',
    categoria: 'Sabonete',
    preco: 10,
    imagem: 'sabonete.jpg',
    descricao: 'Sabonete natural',
  };
  const produtoB: ProdutoLoja = {
    _id: 'produto-b',
    nome: 'Shampoo',
    categoria: 'Shampoo',
    preco: 20,
    imagem: 'shampoo.jpg',
    descricao: 'Shampoo natural',
  };

  beforeEach(() => {
    const storage = new Map<string, string>([
      ['usuarioLogado', JSON.stringify({ _id: usuarioId })],
    ]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FavoritosService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    vi.unstubAllGlobals();
  });

  it('serializes multiple favorite changes to preserve every product', () => {
    service.alternar(produtoA);
    service.alternar(produtoB);

    const primeiraRequisicao = httpTestingController.expectOne(
      `http://localhost:3000/usuarios/${usuarioId}/favoritos/${produtoA._id}`,
    );
    expect(primeiraRequisicao.request.method).toBe('PATCH');
    primeiraRequisicao.flush([produtoA]);

    const segundaRequisicao = httpTestingController.expectOne(
      `http://localhost:3000/usuarios/${usuarioId}/favoritos/${produtoB._id}`,
    );
    expect(segundaRequisicao.request.method).toBe('PATCH');
    segundaRequisicao.flush([produtoA, produtoB]);

    expect(service.favoritos()).toEqual([produtoA, produtoB]);
  });

  it('does not let an older favorites load overwrite a change', () => {
    service.carregarFavoritos();
    service.alternar(produtoA);

    const loadRequest = httpTestingController.expectOne(
      `http://localhost:3000/usuarios/${usuarioId}/favoritos`,
    );
    const updateRequest = httpTestingController.expectOne(
      `http://localhost:3000/usuarios/${usuarioId}/favoritos/${produtoA._id}`,
    );

    loadRequest.flush([]);
    updateRequest.flush([produtoA]);

    expect(service.favoritos()).toEqual([produtoA]);
  });
});
