import { Component, OnInit, signal, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginService } from '../../core/services/login.service';
import { UsuariosService } from '../../core/services/usuarios.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatToolbarModule, MatButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private readonly loginService = inject(LoginService);
  private readonly usuariosService = inject(UsuariosService);
  private readonly route = inject(ActivatedRoute);
  erroLogin = signal(false);
  exibirEsqueciSenha = signal(false);
  erroEsqueci = signal(false);
  sucessoEsqueci = signal(false);
  modoCadastro = signal(false);
  cadastroErro = signal('');
  cadastroCarregando = signal(false);
  cadastroSucesso = signal(false);

  formLogin!: FormGroup;
  formEsqueci!: FormGroup;
  formCadastro!: FormGroup;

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
      novaSenha: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.formCadastro = this.fb.group(
      {
        nome: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
        cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
        endereco: ['', Validators.required],
        senha: ['', [Validators.required, Validators.minLength(6)]],
        confirmarSenha: ['', Validators.required],
      },
      { validators: this.validarSenhasIguais },
    );
  }

  private validarSenhasIguais(control: AbstractControl): ValidationErrors | null {
    const senha = control.get('senha')?.value;
    const confirmarSenha = control.get('confirmarSenha')?.value;

    if (!senha || !confirmarSenha) {
      return null;
    }

    return senha === confirmarSenha ? null : { senhaDiferente: true };
  }

  ngOnInit(): void {
    this.setupForm();
    this.route.queryParamMap.subscribe((params) => {
      this.modoCadastro.set(
        this.route.snapshot.data['modoCadastro'] === true ||
          params.get('modo') === 'cadastro',
      );
      this.cadastroSucesso.set(params.get('cadastro') === 'sucesso');
    });
  }

  onSubmit(): void {
    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }

    const { email, senha } = this.formLogin.value;

    this.loginService.login({ email, senha }).subscribe({
      next: (resposta) => {
        this.erroLogin.set(false);
        localStorage.setItem('usuarioLogado', JSON.stringify(resposta.usuario));
        void this.router.navigate(['/']);
      },
      error: (erro) => {
        console.error('Erro no login:', erro);
        this.erroLogin.set(true);
      },
    });
  }

  onCadastrar(): void {
    if (this.cadastroCarregando()) {
      return;
    }

    if (this.formCadastro.invalid) {
      this.formCadastro.markAllAsTouched();
      return;
    }

    const dados = this.formCadastro.getRawValue();
    const email = dados.email.trim().toLowerCase();

    this.cadastroErro.set('');
    this.cadastroSucesso.set(false);
    this.cadastroCarregando.set(true);

    this.usuariosService
      .cadastrar({
        nome: dados.nome.trim(),
        email,
        cpf: dados.cpf.replace(/\D/g, ''),
        cep: dados.cep.replace(/\D/g, ''),
        endereco: dados.endereco.trim(),
        senha: dados.senha,
      })
      .subscribe({
        next: () => {
          this.cadastroCarregando.set(false);
          void this.router.navigate(['/login'], {
            queryParams: { cadastro: 'sucesso' },
            replaceUrl: true,
          });
        },
        error: (erro) => {
          this.cadastroCarregando.set(false);
          const mensagem = erro.error?.message;
          this.cadastroErro.set(
            Array.isArray(mensagem)
              ? mensagem.join(' ')
              : typeof mensagem === 'string'
                ? mensagem
                : 'Não foi possível criar sua conta. Confira os dados e tente novamente.',
          );
        },
      });
  }

  onModificarSenha(): void {
    if (this.formEsqueci.invalid) {
      this.formEsqueci.markAllAsTouched();
      return;
    }

    console.warn(
      'A recuperação de senha ainda precisa ser implementada no backend.',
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