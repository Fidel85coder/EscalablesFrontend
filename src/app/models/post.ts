import { User } from './user';

export interface PostCommunity {
  _id: string;
  nombre: string;
  descripcion: string;
}

export interface CreatePostInput {
  titulo: string;
  contenido: string;
  comunidadId: string;
}

export interface Post {
  _id?: string;
  titulo: string;
  contenido: string;
  fechaCreacion?: string;
  usuarioId: string | User;
  comunidadId: string | PostCommunity;
  score?: number;
  userVote?: number;
  commentCount?: number;
}
