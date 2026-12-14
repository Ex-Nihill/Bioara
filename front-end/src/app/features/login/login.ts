import { Component, OnInit, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../core/services/login.service';
import { inject } from '@angular/core';



@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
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


  formLogin!: FormGroup;
   formEsqueci!: FormGroup; // Novo formulário para alteração de senha
  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {}
  setupForm(): void {
    this.formLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
      cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      endereco: ['', Validators.required],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', Validators.required],
    },
    { validators: this.validarSenhasIguais },
  );

  readonly formEsqueci = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    novaSenha: ['', [Validators.required, Validators.minLength(6)]],
    confirmarNovaSenha: ['', Validators.required],
  });

  validarSenhasIguais(
    control: AbstractControl,
  ): ValidationErrors | null {
    const senha = control.get('senha')?.value;
    const confirmar = control.get('confirmarSenha')?.value;

    if (!senha || !confirmar) return null;

    return senha === confirmar ? null : { senhasDiferentes: true };
  }

  private obterUsuarios(): UsuarioBioara[] {
    try {
      return JSON.parse(
        localStorage.getItem('usuarios') ?? '[]',
      ) as UsuarioBioara[];
    } catch {
      return [];
    }
  }

  private salvarUsuarios(usuarios: UsuarioBioara[]): void {
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
  }

  campoLoginInvalido(campo: string): boolean {
    const controle = this.formLogin.get(campo);
    return !!controle && controle.invalid && controle.touched;
  }

  campoCadastroInvalido(campo: string): boolean {
    const controle = this.formCadastro.get(campo);
    return !!controle && controle.invalid && controle.touched;
  }

  campoEsqueciInvalido(campo: string): boolean {
    const controle = this.formEsqueci.get(campo);
    return !!controle && controle.invalid && controle.touched;
  }

  alternarModo(): void {
    this.modoCadastro.update((valor) => !valor);
    this.exibirEsqueciSenha.set(false);

    this.erroLogin.set('');
    this.erroCadastro.set('');
    this.sucessoCadastro.set('');

    this.formLogin.reset();
    this.formCadastro.reset();
    this.formEsqueci.reset();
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

  recuperarSenha(): void {
    this.erroEsqueci.set('');
    this.sucessoEsqueci.set('');

    if (this.formEsqueci.invalid) {
      this.formEsqueci.markAllAsTouched();
      return;
    }

    const dados = this.formEsqueci.getRawValue();

    if (dados.novaSenha !== dados.confirmarNovaSenha) {
      this.erroEsqueci.set('As senhas não coincidem.');
      return;
    }

    const usuarios = this.obterUsuarios();

    const indice = usuarios.findIndex(
      (usuario) =>
        usuario.email.toLowerCase() === dados.email!.trim().toLowerCase(),
    );

    if (indice === -1) {
      this.erroEsqueci.set('E-mail não encontrado.');
      return;
    }

    usuarios[indice] = {
      ...usuarios[indice],
      senha: dados.novaSenha!,
    };

    this.salvarUsuarios(usuarios);

    this.sucessoEsqueci.set('Senha alterada com sucesso!');

    this.formEsqueci.reset();
  }
}
