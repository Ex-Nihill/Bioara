import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { CarrinhoService } from './carrinho.services';

describe('CarrinhoService', () => {
  let service: CarrinhoService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('minha-loja-carrinho-visitante');
    localStorage.removeItem('usuarioLogado');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CarrinhoService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('groups matching products and updates quantity and total', () => {
    const produto = { _id: 'produto-1', nome: 'Sabonete', preco: 12.5 };

    service.adicionar(produto);
    service.adicionar(produto);

    expect(service.itens()).toEqual([{ ...produto, quantidade: 2 }]);
    expect(JSON.parse(localStorage.getItem('minha-loja-carrinho-visitante')!)).toEqual([
      { ...produto, quantidade: 2 },
    ]);
    expect(service.quantidade()).toBe(2);
    expect(service.total()).toBe(25);

    service.diminuirQuantidade(service.itens()[0]);

    expect(service.itens()).toEqual([{ ...produto, quantidade: 1 }]);
    expect(service.quantidade()).toBe(1);
    expect(service.total()).toBe(12.5);
  });

  it('removes the item when its quantity is decreased from one', () => {
    service.adicionar({
      _id: 'produto-1',
      nome: 'Sabonete',
      preco: 12.5,
    });

    service.diminuirQuantidade(service.itens()[0]);

    expect(service.itens()).toEqual([]);
    expect(service.carrinhoVazio()).toBe(true);
  });

  it('restores the visitor cart from local storage', () => {
    const item = {
      _id: 'produto-1',
      nome: 'Sabonete',
      preco: 12.5,
      quantidade: 2,
    };
    localStorage.setItem('minha-loja-carrinho-visitante', JSON.stringify([item]));

    service.carregarCarrinhoDoUsuarioAtual();

    expect(service.itens()).toEqual([item]);
    expect(service.total()).toBe(25);
  });
});
