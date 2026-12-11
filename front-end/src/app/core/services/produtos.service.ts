
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Produto {
  _id: string;
  nome: string;
  categoria: string;
  precoOriginal: number;
  preco: number;
  imagem: string;
  avaliacao: number;
  descricao: string;
  estoque: number;
  ativo: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ProdutosService {
  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/produtos';

  listarProdutos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.apiUrl);
  }
}
