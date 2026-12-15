import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CarrinhoFacade } from '../../../core/facades/carrinho.facade';
import { ProdutoLoja } from '../../../core/models/produto-loja';
import { FavoritosService } from '../../../core/services/favoritos.service';

import { ProdutosService, Produto as ProdutoApi } from '../../../core/services/produtos.service';

type Produto = ProdutoApi;

@Component({
  selector: 'app-produtos-home',
  imports: [RouterLink],
  templateUrl: './produtos-home.html',
  styleUrl: './produtos-home.css',
})
export class ProdutosHome implements OnInit {
  termoBusca = '';
  readonly paginaPromocoes: boolean;
  produtoSelecionado: Produto | null = null;
  mensagemCarrinho = '';
  private carrinhoFacade = inject(CarrinhoFacade);
  readonly favoritosService = inject(FavoritosService);
  private cdr = inject(ChangeDetectorRef);
  private timeoutConfirmacao?: number;
  private router = inject(Router);
  private produtosService = inject(ProdutosService);
  constructor(rota: ActivatedRoute) {
    this.paginaPromocoes = rota.snapshot.data['promocoes'] === true;
  }

  
ngOnInit(): void {
  // Carrega os favoritos do usuário conectado
  this.favoritosService.carregarFavoritos();

  // Carrega os produtos do banco de dados
  this.produtosService.listarProdutos().subscribe({
    next: (produtos) => {
      this.produtos = produtos.filter((produto) => produto.ativo);

      this.cdr.detectChanges();

      console.log('Produtos da página inicial:', this.produtos);
    },
    error: (erro) => {
      console.error('Erro ao buscar produtos:', erro);
    },
  });
}

  produtos: Produto[] = [];

  get produtosFiltrados(): Produto[] {
    const termo = this.termoBusca.trim().toLowerCase();
    return this.produtos.filter((produto) =>
      `${produto.nome} ${produto.categoria}`.toLowerCase().includes(termo),
    );
  }
  get produtosExibidos(): Produto[] {
    return this.produtosFiltrados.slice(0, 3);
  }
  obterEstrelas(avaliacao: number): string {
    return `${'★'.repeat(Math.round(avaliacao))}${'☆'.repeat(5 - Math.round(avaliacao))}`;
  }

  produtoParaFavorito(produto: Produto): ProdutoLoja {
    return {
      _id: produto._id,
      nome: produto.nome,
      categoria: produto.categoria,
      preco: produto.preco,
      imagem: produto.imagem,
      descricao: `${produto.nome}: produto de ${produto.categoria.toLowerCase()}, desenvolvido para complementar sua rotina de autocuidado com uma proposta inspirada na natureza.`,
    };
  }

  alternarFavorito(produto: Produto, evento?: Event): void {
    evento?.stopPropagation();
    this.favoritosService.alternar(this.produtoParaFavorito(produto));
  }

  estaFavorito(produto: Produto): boolean {
    return this.favoritosService.estaFavorito(this.produtoParaFavorito(produto));
  }

  mostrarConfirmacaoCarrinho(produto: Produto): void {
    this.mensagemCarrinho = `${produto.nome} adicionado ao carrinho!`;
    this.cdr.detectChanges();

    if (this.timeoutConfirmacao) {
      clearTimeout(this.timeoutConfirmacao);
    }

    this.timeoutConfirmacao = setTimeout(() => {
      this.mensagemCarrinho = '';
      this.cdr.detectChanges();
    }, 1800);
  }

  abrirDetalhes(produto: Produto): void {
    this.produtoSelecionado = produto;
  }

  fecharDetalhes(): void {
    this.produtoSelecionado = null;
  }

  adicionarAoCarrinho(produto: Produto): void {
    const usuarioLogado = localStorage.getItem('usuarioLogado');

    if (!usuarioLogado) {
      this.router.navigate(['/login']);
      return;
    }

    this.carrinhoFacade.adicionarProduto({
       _id: produto._id,
      nome: produto.nome,
      preco: produto.preco,
    });
    this.mostrarConfirmacaoCarrinho(produto);
    this.fecharDetalhes();
  }

  private converterPreco(valorFormatado: string): number {
    return Number(
      valorFormatado
        .replace(/[^\d,.-]/g, '')
        .replace(/\./g, '')
        .replace(',', '.'),
    );
  }
}
