
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginResposta {
  mensagem: string;
  usuario: {
    _id: string;
    nome: string;
    email: string;
    endereco?: string;
    cep?: string;
    cpf?: string;
    telefone?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/auth/login';

  login(dados: { email: string; senha: string }): Observable<LoginResposta> {
    return this.http.post<LoginResposta>(this.apiUrl, dados);
  }
}
