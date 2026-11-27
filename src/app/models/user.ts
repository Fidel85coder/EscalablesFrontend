export interface User {
  _id?: string;
  username: string;
  email: string;
  rol: 'usuario' | 'administrador';
  fechaRegistro?: string | Date;
}
