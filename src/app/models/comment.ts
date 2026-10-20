import {User} from './user';

export interface Comment {
  _id?: string;
  contenido: string;
  fechaCreacion?: Date;
  usuarioId: string | User;
  postId: string;
  comentarioPadreId?: string | null;
  respuestas?: Comment[];
}
