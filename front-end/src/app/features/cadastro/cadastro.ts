import { Component, OnInit, inject } from '@angular/core';
import {
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormBuilder,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { MatAnchor } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { UsuariosService } from '../../core/services/usuarios.service';


interface Usuario {
  nome: string;
  email: string;
  senha: string;
  endereco?: string;
  cep?: number | string;
  cpf?: number | string;
  telefone?: number | string;

}
@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, MatAnchor, RouterLink, MatButton],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class Cadastro implements OnInit {
  formulario!: FormGroup;
  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {}
private usuariosService = inject(UsuariosService);
  validarSenhasIguais(group: AbstractControl): ValidationErrors | null {
    const senha = group.get('senha')?.value;
    const confirmarSenha = group.get('confirmarSenha')?.value;

    if (!senha || !confirmarSenha) {
      return null;
    }

    return senha === confirmarSenha ? null : { senhaDiferente: true };
  }

  setupForm(): void {
    this.formulario = this.fb.group(
      {
        //cadstro de infos pessoais e login

        nome: ['', [Validators.required, Validators.minLength(3)]],

        email: ['', [Validators.required, Validators.email]],

        senha: ['', [Validators.required, Validators.minLength(6)]],

        confirmarSenha: ['', [Validators.required]],

        //endereço

        // telefone: ['', [
        //   Validators.required
        // ]],

        cpf: ['', [Validators.required, Validators.minLength(11)]],

        cep: ['', [Validators.required, Validators.minLength(8)]],

        endereco: ['', [Validators.required]],
      },
      { validators: this.validarSenhasIguais },
    );
  }
  ngOnInit(): void {
    this.setupForm();
  }

  getUsuarios(): Usuario[] {
    const dados = localStorage.getItem('usuarios');
    return dados ? JSON.parse(dados) : [];
  }
  salvarUsuario(lista: Usuario[]): void {
    localStorage.setItem('usuarios', JSON.stringify(lista));
  }
  
onSubmit(): void {
  if (this.formulario.invalid) {
    this.formulario.markAllAsTouched();
    return;
  }

  const { nome, email, endereco, senha, confirmarSenha, cep, cpf } =
    this.formulario.value;

  if (senha !== confirmarSenha) {
    this.formulario.setErrors({ senhaDiferente: true });
    return;
  }

  const novoUsuario = {
    nome: String(nome).trim(),
    email: String(email).trim(),
    endereco: String(endereco).trim(),
    senha: String(senha),
    cep: String(cep),
    cpf: String(cpf),
  };

  this.usuariosService.cadastrar(novoUsuario).subscribe({
    next: (usuario) => {
      console.log('Usuário cadastrado:', usuario);

      this.router.navigate(['/login']);
    },
    error: (erro) => {
  console.error('Status:', erro.status);
  console.error('Mensagem do backend:', erro.error);
  console.error('Detalhes:', erro.error?.message);
},
  });
}

}
