
import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ProdutoLoja } from '../models/produto-loja';

@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/usuarios';

  private readonly lista = signal<ProdutoLoja[]>([]);
  readonly favoritos = this.lista.asReadonly();

  private obterUsuarioId(): string | null {
    const usuarioLogado = localStorage.getItem('usuarioLogado');

    if (!usuarioLogado) return null;

    try {
      const usuario = JSON.parse(usuarioLogado) as { _id?: string };
      return usuario._id ?? null;
    } catch {
      return null;
    }
  }

  carregarFavoritos(): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      this.lista.set([]);
      return;
    }

    this.http.get<ProdutoLoja[]>(
      `${this.apiUrl}/${usuarioId}/favoritos`
    ).subscribe({
      next: (resposta) => this.lista.set(resposta),
      error: (erro) => console.error('Erro ao carregar favoritos:', erro),
    });
  }

  estaFavorito(produto: ProdutoLoja): boolean {
    return this.lista().some((item) => item._id === produto._id);
  }

  alternar(produto: ProdutoLoja): void {
    const usuarioId = this.obterUsuarioId();

    if (!usuarioId) {
      console.error('É necessário estar logado para favoritar produtos.');
      console.log('ID do usuário:', usuarioId);
console.log('ID do produto:', produto._id);
      return;
    }

    this.http.patch<ProdutoLoja[]>(
      `${this.apiUrl}/${usuarioId}/favoritos/${produto._id}`,
      {}
    ).subscribe({
      next: (resposta) => this.lista.set(resposta),
      error: (erro) => console.error('Erro ao atualizar favorito:', erro),
    });
  }

  remover(produto: ProdutoLoja): void {
    if (this.estaFavorito(produto)) {
      this.alternar(produto);
    }
  }
}
