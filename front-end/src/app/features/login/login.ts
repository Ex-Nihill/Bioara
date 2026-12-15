import { Component, OnInit, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../core/services/login.service';
import { inject } from '@angular/core';



@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatToolbarModule, RouterLink, MatButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private loginService = inject(LoginService);
  erroLogin = signal(false);


  //estrutura para modifivar senha
  
  exibirEsqueciSenha = signal(false);
  erroEsqueci = signal(false);
  sucessoEsqueci = signal(false);
  modoCadastro = signal(false);


  formLogin!: FormGroup;
   formEsqueci!: FormGroup; // Novo formulário para alteração de senha
  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {}
  setupForm(): void {
    this.formLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
    });
    


    this.formEsqueci = this.fb.group({
      emailRecuperacao: ['', [Validators.required, Validators.email]],
      novaSenha: ['', [Validators.required, Validators.minLength(6)]]
    })
  }
  ngOnInit(): void {
    this.setupForm();
  }
  
  
onSubmit(): void {
  if (this.formLogin.invalid) {
    this.formLogin.markAllAsTouched();
    return;
  }

  const { email, senha } = this.formLogin.value;

  this.loginService.login({ email, senha }).subscribe({
    next: (resposta) => {
      console.log('Login realizado:', resposta);

      this.erroLogin.set(false);

      localStorage.setItem(
        'usuarioLogado',
        JSON.stringify(resposta.usuario)
      );

      this.router.navigate(['/']);
    },

    error: (erro) => {
      console.error('Erro no login:', erro);
      this.erroLogin.set(true);
    },
  });
}

  onModificarSenha(): void {
  if (this.formEsqueci.invalid) {
    this.formEsqueci.markAllAsTouched();
    return;
  }

  console.warn(
    'A recuperação de senha ainda precisa ser implementada no backend.'
  );

  this.erroEsqueci.set(false);
  this.sucessoEsqueci.set(false);
}

  abrirEsqueciSenha(): void {
    this.exibirEsqueciSenha.set(true);
    this.erroLogin.set(false);
    this.erroEsqueci.set(false);
    this.sucessoEsqueci.set(false);
  }

  voltarParaLogin(): void {
    this.exibirEsqueciSenha.set(false);
    this.erroLogin.set(false);
    this.erroEsqueci.set(false);
    this.sucessoEsqueci.set(false);
    this.formLogin.reset();
  }
}