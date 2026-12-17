
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pedido } from '../models/pedidos';

interface PedidoApi {
  _id: string;
  createdAt: string;
  valorTotal: number;
  status: string;
  itens: {
    nome: string;
    preco: number;
    quantidade: number;
    subtotal: number;
    produto?: {
      imagem?: string;
      descricao?: string;
    };
  }[];
}

@Injectable({
  providedIn: 'root',
})
export class PedidosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/pedidos';

  private readonly lista = signal<Pedido[]>([]);
  readonly pedidos = this.lista.asReadonly();

  listarPedidos(usuarioId: string): void {
    this.http.get<PedidoApi[]>(`${this.apiUrl}/${usuarioId}`).subscribe({
      next: (resposta) => {
        const pedidosConvertidos: Pedido[] = resposta.map((pedido) => {
          const dataCompra = new Date(pedido.createdAt);
          const previsao = new Date(dataCompra);
          previsao.setDate(previsao.getDate() + 7);

          return {
            id: pedido._id,
            dataCompra: pedido.createdAt,
            previsaoEntrega: previsao.toISOString(),
            total: pedido.valorTotal,
            status: this.converterStatus(pedido.status),
            itens: pedido.itens.map((item) => ({
              nome: item.nome,
              descricao: item.produto?.descricao ?? '',
              imagem: item.produto?.imagem ?? '',
              preco: item.preco,
              quantidade: item.quantidade,
            })),
          };
        });

        this.lista.set(pedidosConvertidos);
      },
      error: (erro) => {
        console.error('Erro ao carregar pedidos:', erro);
      },
    });
  }

  private converterStatus(
    status: string,
  ): Pedido['status'] {
    const statusMapeado: Record<string, Pedido['status']> = {
      pendente: 'Pedido confirmado',
      confirmado: 'Pedido confirmado',
      enviado: 'Enviado',
      entregue: 'Entregue',
      cancelado: 'Pedido confirmado',
    };

    return statusMapeado[status] ?? 'Pedido confirmado';
  }

  registrarCompra(
    usuarioId: string,
    dados: {
      enderecoEntrega: string;
      formaPagamento: string;
    },
  ): Observable<any> {
    return this.http.post(`${this.apiUrl}/${usuarioId}`, dados);
  }
}
