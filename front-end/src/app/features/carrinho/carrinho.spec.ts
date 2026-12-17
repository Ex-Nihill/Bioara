import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Carrinho } from './carrinho';

describe('Carrinho', () => {
  let component: Carrinho;
  let fixture: ComponentFixture<Carrinho>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    localStorage.setItem('usuarioLogado', JSON.stringify({ _id: 'usuario-1' }));

    await TestBed.configureTestingModule({
      imports: [Carrinho],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Carrinho);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem('usuarioLogado');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the saved cart when the page is initialized', () => {
    fixture.detectChanges();

    const request = httpTestingController.expectOne(
      'http://localhost:3000/carrinho/usuario-1',
    );
    request.flush({
      usuario: 'usuario-1',
      itens: [
        {
          produto: {
            _id: 'produto-1',
            nome: 'Sabonete',
            preco: 12.5,
          },
          quantidade: 2,
          preco: 12.5,
        },
      ],
      valorTotal: 25,
    });

    expect(component.carrinhoFacade.itens()).toEqual([
      {
        _id: 'produto-1',
        nome: 'Sabonete',
        preco: 12.5,
        quantidade: 2,
        imagem: undefined,
        descricao: undefined,
        categoria: undefined,
      },
    ]);
  });
});
