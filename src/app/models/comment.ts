export interface Comment {
  _id: string;
  contenido: string;
  fechaCreacion: string;
  usuarioId: { _id: string; username: string; rol?: string } | string | null;
  postId: string;
  comentarioPadreId?: string | null;
}

export interface CommentNode extends Comment {
  replies: CommentNode[];
}
