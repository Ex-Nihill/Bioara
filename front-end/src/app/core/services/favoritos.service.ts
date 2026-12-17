
import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ProdutoLoja } from '../models/produto-loja';
import { EMPTY, Subject, catchError, concatMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/usuarios';

  private readonly lista = signal<ProdutoLoja[]>([]);
  private readonly alternancias = new Subject<{
    usuarioId: string;
    produto: ProdutoLoja;
  }>();
  private revisao = 0;
  readonly favoritos = this.lista.asReadonly();

  constructor() {
    this.alternancias
      .pipe(
        concatMap(({ usuarioId, produto }) =>
          this.http
            .patch<ProdutoLoja[]>(
              `${this.apiUrl}/${usuarioId}/favoritos/${produto._id}`,
              {},
            )
            .pipe(
              catchError((erro) => {
                console.error('Erro ao atualizar favorito:', erro);
                return EMPTY;
              }),
            ),
        ),
      )
      .subscribe((resposta) => {
        this.revisao++;
        this.lista.set(resposta);
      });
  }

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

    const revisao = ++this.revisao;
    this.http.get<ProdutoLoja[]>(
      `${this.apiUrl}/${usuarioId}/favoritos`
    ).subscribe({
      next: (resposta) => {
        if (revisao === this.revisao) {
          this.lista.set(resposta);
        }
      },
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
      return;
    }

    this.revisao++;
    this.alternancias.next({ usuarioId, produto });
  }

  remover(produto: ProdutoLoja): void {
    if (this.estaFavorito(produto)) {
      this.alternar(produto);
    }
  }
}
