
import { Component, signal, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

interface UsuarioBioara {
  nome: string;
  email: string;
  cpf: string;
  cep: string;
  endereco: string;
  senha: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly modoCadastro = signal(false);
  readonly exibirEsqueciSenha = signal(false);

  readonly erroLogin = signal('');
  readonly erroCadastro = signal('');
  readonly sucessoCadastro = signal('');
  readonly erroEsqueci = signal('');
  readonly sucessoEsqueci = signal('');

  readonly formLogin = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });

  readonly formCadastro = this.fb.group(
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

  abrirRecuperacao(): void {
    const email = this.formLogin.get('email')?.value ?? '';

    this.formEsqueci.reset({
      email,
      novaSenha: '',
      confirmarNovaSenha: '',
    });

    this.erroEsqueci.set('');
    this.sucessoEsqueci.set('');
    this.exibirEsqueciSenha.set(true);
  }

  voltarLogin(): void {
    this.exibirEsqueciSenha.set(false);
    this.erroEsqueci.set('');
    this.sucessoEsqueci.set('');
    this.formEsqueci.reset();
  }

  entrar(): void {
    this.erroLogin.set('');

    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }

    const { email, senha } = this.formLogin.getRawValue();

    const usuario = this.obterUsuarios().find(
      (item) =>
        item.email.toLowerCase() === email!.trim().toLowerCase() &&
        item.senha === senha,
    );

    if (!usuario) {
      this.erroLogin.set('E-mail ou senha incorretos.');
      return;
    }

    localStorage.setItem(
      'usuarioLogado',
      JSON.stringify({
        nome: usuario.nome,
        email: usuario.email,
        cpf: usuario.cpf,
        cep: usuario.cep,
        endereco: usuario.endereco,
      }),
    );

    void this.router.navigate(['/']);
  }

  cadastrar(): void {
    this.erroCadastro.set('');
    this.sucessoCadastro.set('');

    if (this.formCadastro.invalid) {
      this.formCadastro.markAllAsTouched();
      return;
    }

    const dados = this.formCadastro.getRawValue();
    const usuarios = this.obterUsuarios();

    const emailExiste = usuarios.some(
      (usuario) =>
        usuario.email.toLowerCase() === dados.email!.trim().toLowerCase(),
    );

    if (emailExiste) {
      this.erroCadastro.set('Este e-mail já está cadastrado.');
      return;
    }

    const cpfExiste = usuarios.some(
      (usuario) => usuario.cpf === dados.cpf,
    );

    if (cpfExiste) {
      this.erroCadastro.set('Este CPF já está cadastrado.');
      return;
    }

    const novoUsuario: UsuarioBioara = {
      nome: dados.nome!.trim(),
      email: dados.email!.trim().toLowerCase(),
      cpf: dados.cpf!,
      cep: dados.cep!,
      endereco: dados.endereco!.trim(),
      senha: dados.senha!,
    };

    this.salvarUsuarios([...usuarios, novoUsuario]);

    this.sucessoCadastro.set('Conta criada com sucesso! Você já pode entrar.');

    this.formCadastro.reset();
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
