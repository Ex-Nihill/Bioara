
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { ItemCarrinhoType } from '../models/item-carrinho';

interface ProdutoCarrinhoApi {
  _id: string;
  nome: string;
  categoria?: string;
  preco?: number;
  imagem?: string;
  descricao?: string;
}

interface ItemCarrinhoApi {
  produto: ProdutoCarrinhoApi;
  quantidade: number;
  preco: number;
}

interface CarrinhoApi {
  usuario: string;
  itens: ItemCarrinhoApi[];
  valorTotal: number;
}

@Injectable({
  providedIn: 'root',
})
export class CarrinhoService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly apiUrl = 'http://localhost:3000/carrinho';
  private readonly chaveCarrinhoVisitante = 'minha-loja-carrinho-visitante';

  private carrinho = signal<ItemCarrinhoType[]>([]);

  itens = computed(() => this.carrinho());

  quantidade = computed(() =>
    this.carrinho().reduce(
      (total, item) => total + (item.quantidade ?? 1),
      0,
    ),
  );

  total = computed(() =>
    this.carrinho().reduce(
      (total, item) => total + item.preco * (item.quantidade ?? 1),
      0,
    ),
  );

  carrinhoVazio = computed(() => this.carrinho().length === 0);

  // Recupera o ID do usuário que realizou login
  private obterUsuarioId(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const usuarioLogado = localStorage.getItem('usuarioLogado');

    if (!usuarioLogado) {
      return null;
    }

    try {
      const usuario = JSON.parse(usuarioLogado) as { _id?: string };
      return usuario._id ?? null;
    } catch {
      return null;
    }
  }

  private carregarCarrinhoVisitante(): ItemCarrinhoType[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    let dados: string | null;
    try {
      dados = localStorage.getItem(this.chaveCarrinhoVisitante);
    } catch (erro) {
      console.error('Erro ao acessar o carrinho local:', erro);
      return [];
    }

    if (!dados) {
      return [];
    }

    try {
      const itens: unknown = JSON.parse(dados);
      if (
        Array.isArray(itens) &&
        itens.every(
          (item): item is ItemCarrinhoType =>
            typeof item === 'object' &&
            item !== null &&
            typeof item._id === 'string' &&
            typeof item.nome === 'string' &&
            typeof item.preco === 'number',
        )
      ) {
        return itens;
      }

      console.error('Formato inválido no carrinho local.');
    } catch (erro) {
      console.error('Erro ao interpretar o carrinho local:', erro);
    }

    return [];
  }

  private salvarCarrinhoVisitante(itens: ItemCarrinhoType[]): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.setItem(this.chaveCarrinhoVisitante, JSON.stringify(itens));
    } catch (erro) {
      console.error('Erro ao salvar o carrinho local:', erro);
      throw erro;
    }
  }

  // Converte a resposta do NestJS para o modelo utilizado pelo Angular
  private converterCarrinho(resposta: CarrinhoApi): ItemCarrinhoType[] {
    return resposta.itens.map((item) => ({
      _id: item.produto._id,
      nome: item.produto.nome,
      preco: item.preco,
      quantidade: item.quantidade,
      imagem: item.produto.imagem,
      descricao: item.produto.descricao,
      categoria: item.produto.categoria,
    }));
  }

  // Busca o carrinho no MongoDB
  public carregarCarrinhoDoUsuarioAtual(): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      this.carrinho.set(this.carregarCarrinhoVisitante());
      return;
    }

    this.http.get<CarrinhoApi>(`${this.apiUrl}/${usuarioId}`).subscribe({
      next: (resposta) => {
        this.carrinho.set(this.converterCarrinho(resposta));
      },
      error: (erro) => {
        console.error('Erro ao carregar carrinho:', erro);
      },
    });
  }

  // Adiciona produto
  public adicionar(produto: ItemCarrinhoType): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      const quantidadeAdicionada = produto.quantidade ?? 1;
      const existente = this.carrinho().find((item) => item._id === produto._id);
      const itens = existente
        ? this.carrinho().map((item) =>
            item._id === produto._id
              ? {
                  ...item,
                  quantidade: (item.quantidade ?? 1) + quantidadeAdicionada,
                }
              : item,
          )
        : [...this.carrinho(), { ...produto, quantidade: quantidadeAdicionada }];

      this.carrinho.set(itens);
      this.salvarCarrinhoVisitante(itens);
      return;
    }

    this.http.post(
      `${this.apiUrl}/${usuarioId}/itens`,
      {
        produtoId: produto._id,
        quantidade: produto.quantidade ?? 1,
      },
    ).subscribe({
      next: () => this.carregarCarrinhoDoUsuarioAtual(),
      error: (erro) => {
        console.error('Erro ao adicionar produto:', erro);
      },
    });
  }

  // Diminui a quantidade ou remove o produto quando chegar a zero
  public diminuirQuantidade(produto: ItemCarrinhoType): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      const itemAtual = this.carrinho().find((item) => item._id === produto._id);
      if (!itemAtual) return;

      const quantidadeAtual = itemAtual.quantidade ?? 1;
      const itens =
        quantidadeAtual <= 1
          ? this.carrinho().filter((item) => item._id !== produto._id)
          : this.carrinho().map((item) =>
              item._id === produto._id
                ? { ...item, quantidade: quantidadeAtual - 1 }
                : item,
            );

      this.carrinho.set(itens);
      this.salvarCarrinhoVisitante(itens);
      return;
    }

    const quantidadeAtual = produto.quantidade ?? 1;

    if (quantidadeAtual <= 1) {
      this.deletar(produto);
      return;
    }

    this.http.patch(
      `${this.apiUrl}/${usuarioId}/itens/${produto._id}`,
      { quantidade: quantidadeAtual - 1 },
    ).subscribe({
      next: () => this.carregarCarrinhoDoUsuarioAtual(),
      error: (erro) => {
        console.error('Erro ao atualizar quantidade:', erro);
      },
    });
  }

  // Remove um produto
  public deletar(produto: ItemCarrinhoType): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      const itens = this.carrinho().filter((item) => item._id !== produto._id);
      this.carrinho.set(itens);
      this.salvarCarrinhoVisitante(itens);
      return;
    }

    this.http.delete(
      `${this.apiUrl}/${usuarioId}/itens/${produto._id}`,
    ).subscribe({
      next: () => this.carregarCarrinhoDoUsuarioAtual(),
      error: (erro) => {
        console.error('Erro ao remover produto:', erro);
      },
    });
  }

  // Esvazia o carrinho
  public limpar(): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      this.carrinho.set([]);
      this.salvarCarrinhoVisitante([]);
      return;
    }

    this.http.delete(`${this.apiUrl}/${usuarioId}`).subscribe({
      next: () => this.carrinho.set([]),
      error: (erro) => {
        console.error('Erro ao limpar carrinho:', erro);
      },
    });
  }
}
