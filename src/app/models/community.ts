export interface Community {
  _id?: string;
  nombre: string;
  descripcion: string;
  fechaCreacion?: Date;
  creadorId?: string;
  miembros?: Array<string | { _id?: string }>;
}
