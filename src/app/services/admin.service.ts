import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export type AdminRole = 'usuario' | 'administrador';

export interface AdminUser {
  _id: string;
  username: string;
  email: string;
  rol: AdminRole;
  fechaRegistro?: string;
}

export interface AdminCommunity {
  _id: string;
  nombre: string;
  descripcion: string;
  fechaCreacion?: string;
  creadorId: { _id: string; username: string; email?: string } | string | null;
  miembros: string[];
}

export interface AdminPost {
  _id: string;
  titulo: string;
  contenido: string;
  fechaCreacion?: string;
  usuarioId: { _id: string; username: string } | string | null;
  comunidadId: { _id: string; nombre: string } | string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/admin';

  readonly users = signal<AdminUser[]>([]);
  readonly communities = signal<AdminCommunity[]>([]);
  readonly posts = signal<AdminPost[]>([]);

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.apiUrl}/users`).pipe(
      tap(users => this.users.set(users))
    );
  }

  updateUserRole(userId: string, rol: AdminRole): Observable<AdminUser> {
    return this.http.patch<AdminUser>(`${this.apiUrl}/users/${userId}/role`, { rol }).pipe(
      tap(updatedUser => this.users.update(users =>
        users.map(user => user._id === userId ? updatedUser : user)
      ))
    );
  }

  deleteUser(userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/users/${userId}`).pipe(
      tap(() => this.users.update(users => users.filter(user => user._id !== userId)))
    );
  }

  getCommunities(): Observable<AdminCommunity[]> {
    return this.http.get<AdminCommunity[]>(`${this.apiUrl}/communities`).pipe(
      tap(communities => this.communities.set(communities))
    );
  }

  deleteCommunity(communityId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/communities/${communityId}`).pipe(
      tap(() => this.communities.update(communities =>
        communities.filter(community => community._id !== communityId)
      ))
    );
  }

  getPosts(): Observable<AdminPost[]> {
    return this.http.get<AdminPost[]>(`${this.apiUrl}/posts`).pipe(
      tap(posts => this.posts.set(posts))
    );
  }

  deletePost(postId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/posts/${postId}`).pipe(
      tap(() => this.posts.update(posts => posts.filter(post => post._id !== postId)))
    );
  }
}
