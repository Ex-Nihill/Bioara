import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CarrinhoFacade } from '../../../core/facades/carrinho.facade';
import { FavoritosService } from '../../../core/services/favoritos.service';
import { ProdutoLoja } from '../../../core/models/produto-loja';
import { ProdutosService, Produto as ProdutoApi } from '../../../core/services/produtos.service';

type Produto = ProdutoApi;

@Component({
  selector: 'app-produtos',
  imports: [FormsModule, RouterLink],
  templateUrl: './produtos.html',
  styleUrl: './produtos.css',
})
export class Produtos implements OnInit {
  termoBusca = '';
  readonly paginaPromocoes: boolean;
  produtoSelecionado: Produto | null = null;
  mensagemCarrinho = '';
  mostrarTodosProdutos = false;
  carregandoProdutos = true;
  erroAoCarregarProdutos = false;
  private carrinhoFacade = inject(CarrinhoFacade);
  readonly favoritosService = inject(FavoritosService);
  private cdr = inject(ChangeDetectorRef);
  private timeoutConfirmacao?: number;
  private router = inject(Router);

  private produtosService = inject(ProdutosService);
 
ngOnInit(): void {
  // Carrega os favoritos do usuário conectado
  this.favoritosService.carregarFavoritos();

  // Carrega os produtos do banco de dados
  this.produtosService.listarProdutos().subscribe({
    next: (produtos) => {
      this.produtos = produtos.filter((produto) => produto.ativo);
      this.carregandoProdutos = false;
    },
    error: (erro) => {
      console.error('Erro ao buscar produtos:', erro);
      this.carregandoProdutos = false;
      this.erroAoCarregarProdutos = true;
    },
  });
}

  constructor(rota: ActivatedRoute) {
    this.paginaPromocoes = rota.snapshot.data['promocoes'] === true;
  }

  readonly categorias = [
    {
      nome: 'Sabonete',
      imagem: '/images/sabonetes.jpg',
    },
    {
      nome: 'Shampoo',
      imagem:
        'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=500&q=80',
    },
    {
      nome: 'Hidratante',
      imagem:
        'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=500&q=80',
    },
  ];

 produtos: Produto[] = [];

  get produtosFiltrados(): Produto[] {
    const termo = this.termoBusca.trim().toLowerCase();
    return this.produtos.filter((produto) =>
      `${produto.nome} ${produto.categoria}`.toLowerCase().includes(termo),
    );
  }

  get produtosExibidos(): Produto[] {
    return this.mostrarTodosProdutos ? this.produtosFiltrados : this.produtosFiltrados.slice(0, 3);
  }

  get existemMaisProdutos(): boolean {
    return this.produtosFiltrados.length > 3;
  }
  alternarProdutos(): void {
    this.mostrarTodosProdutos = !this.mostrarTodosProdutos;
  }

  obterEstrelas(avaliacao: number): string {
    return `${'★'.repeat(Math.round(avaliacao))}${'☆'.repeat(5 - Math.round(avaliacao))}`;
  }

  mostrarConfirmacaoCarrinho(produto: Produto): void {
    this.mensagemCarrinho = `${produto.nome} adicionado ao carrinho!`;
    this.cdr.detectChanges();

    window.clearTimeout(this.timeoutConfirmacao);
    this.timeoutConfirmacao = window.setTimeout(() => {
      this.mensagemCarrinho = '';
      this.cdr.detectChanges();
    }, 1800);
  }

  selecionarCategoria(nome: string): void {
    this.termoBusca = this.termoBusca === nome ? '' : nome;
  }

  produtoParaFavorito(produto: Produto): ProdutoLoja {
    return {
      _id: produto._id,
      nome: produto.nome,
      categoria: produto.categoria,
      preco: produto.preco,
      imagem: produto.imagem,
      descricao: produto.descricao,
    };
  }

  alternarFavorito(produto: Produto, evento?: Event): void {
    evento?.stopPropagation();
     console.log('ID do produto:', produto._id);
  console.log('Produto completo:', produto);
    this.favoritosService.alternar(this.produtoParaFavorito(produto));
  }

  estaFavorito(produto: Produto): boolean {
    return this.favoritosService.estaFavorito(this.produtoParaFavorito(produto));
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
    imagem: produto.imagem,
    categoria: produto.categoria,
    descricao: produto.descricao,
    quantidade: 1,
  });

  this.mostrarConfirmacaoCarrinho(produto);
  this.fecharDetalhes();
}
  formatarPreco(valor: number): string {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
}
