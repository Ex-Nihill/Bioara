
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Usuario {
  _id?: string;
  nome: string;
  email: string;
  senha: string;
  endereco?: string;
  cep?: string;
  cpf?: string;
  telefone?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UsuariosService {
  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/usuarios';

  cadastrar(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario);
  }

  
}
