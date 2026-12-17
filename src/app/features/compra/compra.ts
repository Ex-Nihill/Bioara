
import { Component, inject, OnDestroy, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CarrinhoFacade } from '../../core/facades/carrinho.facade';
import { PedidosService } from '../../core/services/pedidos.service';

@Component({
  selector: 'app-compra',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './compra.html',
  styleUrl: './compra.css',
})
export class Compra implements OnDestroy {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  readonly carrinhoFacade = inject(CarrinhoFacade);
  private readonly pedidosService = inject(PedidosService);
  readonly pedidoConfirmado = signal(false);
  readonly carregando = signal(false);
readonly mensagemErro = signal('');
  private redirecionamentoId?: ReturnType<typeof setTimeout>;

  readonly formularioCompra = this.formBuilder.group({
    nome: ['', Validators.required],
    telefone: ['', Validators.required],
    cep: ['', [Validators.required, Validators.minLength(8)]],
    endereco: ['', Validators.required],
    numero: ['', Validators.required],
    complemento: [''],
    bairro: ['', Validators.required],
    cidade: ['', Validators.required],
    estado: ['', Validators.required],
    pagamento: ['pix', Validators.required],
    numeroCartao: [''],
    validade: [''],
    cvv: [''],
  });

  
finalizarCompra(): void {
  if (this.pedidoConfirmado() || this.carregando()) {
    return;
  }

  if (this.formularioCompra.invalid) {
    this.formularioCompra.markAllAsTouched();
    return;
  }

  const usuarioLogado = localStorage.getItem('usuarioLogado');

  if (!usuarioLogado) {
    this.mensagemErro.set('Você precisa estar logado para finalizar a compra.');
    return;
  }

  let usuarioId: string;

  try {
    const usuario = JSON.parse(usuarioLogado) as { _id?: string };
    usuarioId = usuario._id ?? '';

    if (!usuarioId) {
      this.mensagemErro.set('Não foi possível identificar seu usuário.');
      return;
    }
  } catch {
    this.mensagemErro.set('Não foi possível identificar seu usuário.');
    return;
  }

  const dadosFormulario = this.formularioCompra.getRawValue();

  const enderecoEntrega = [
    dadosFormulario.endereco,
    dadosFormulario.numero,
    dadosFormulario.complemento,
    dadosFormulario.bairro,
    dadosFormulario.cidade,
    dadosFormulario.estado,
    `CEP: ${dadosFormulario.cep}`,
  ].filter(Boolean).join(', ');

  const dadosPedido = {
    enderecoEntrega,
    formaPagamento: dadosFormulario.pagamento ?? 'pix',
  };

  this.carregando.set(true);
  this.mensagemErro.set('');

  this.pedidosService.registrarCompra(usuarioId, dadosPedido).subscribe({
    next: () => {
      this.carrinhoFacade.carregarCarrinhoDoUsuarioAtual();
      this.pedidoConfirmado.set(true);
      this.carregando.set(false);

      this.redirecionamentoId = setTimeout(() => {
        void this.router.navigateByUrl('/');
      }, 3000);
    },
    error: (erro) => {
      console.error('Erro ao finalizar compra:', erro);
      this.mensagemErro.set(
        erro.error?.message ?? 'Não foi possível finalizar seu pedido.',
      );
      this.carregando.set(false);
    },
  });
}


  ngOnDestroy(): void {
    if (this.redirecionamentoId) {
      clearTimeout(this.redirecionamentoId);
    }
  }
}
