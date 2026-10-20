import {User} from './user';

export interface Post {
  _id?: string;
  titulo: string;
  contenido: string;
  fechaCreacion?: Date;
  usuarioId: string | User;
  comunidadId: string;
  score?: number;
  userVote?: number;
  commentCount?: number;
}
