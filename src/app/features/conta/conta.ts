
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

interface UsuarioConta {
  nome: string;
  email: string;
  endereco?: string;
  cep?: string | number;
  cpf?: string | number;
  telefone?: string | number;
}

@Component({
  selector: 'app-conta',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './conta.html',
  styleUrl: './conta.css',
})
export class Conta implements OnInit {
  usuario: UsuarioConta | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.usuario = this.getUsuarioLogado();
  }

  getUsuarioLogado(): UsuarioConta | null {
    try {
      const dados = localStorage.getItem('usuarioLogado');

      if (!dados) {
        return null;
      }

      const usuario = JSON.parse(dados);

      if (!usuario?.nome || !usuario?.email) {
        localStorage.removeItem('usuarioLogado');
        return null;
      }

      return usuario as UsuarioConta;
    } catch {
      localStorage.removeItem('usuarioLogado');
      return null;
    }
  }

  sair(): void {
    localStorage.removeItem('usuarioLogado');
    void this.router.navigate(['/login']);
  }
}
