
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PedidosService } from '../../core/services/pedidos.service';

@Component({
  selector: 'app-minhas-compras',
  imports: [RouterLink],
  templateUrl: './minhas-compras.html',
  styleUrl: './minhas-compras.css',
})
export class MinhasCompras implements OnInit {
  readonly pedidosService = inject(PedidosService);

  ngOnInit(): void {
    const usuarioLogado = localStorage.getItem('usuarioLogado');

    if (!usuarioLogado) {
      return;
    }

    try {
      const usuario = JSON.parse(usuarioLogado) as { _id?: string };

      if (usuario._id) {
        this.pedidosService.listarPedidos(usuario._id);
      }
    } catch (erro) {
      console.error('Erro ao identificar usuário:', erro);
    }
  }

  formatarData(data: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'long',
    }).format(new Date(data));
  }

  formatarPreco(valor: number): string {
    return valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }
}
