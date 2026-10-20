import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';

const MOCK_USER = {
  _id: 'u1',
  username: 'estudiante_demo',
  email: 'estudiante@universidad.edu',
  rol: 'administrador'
};

const MOCK_COMMUNITIES = [
  { _id: 'c1', nombre: 'rock', descripcion: 'Comunidad de rock y metal universitario', miembros: ['u1'] },
  { _id: 'c2', nombre: 'programacion', descripcion: 'Dudas sobre Java, Web y Algoritmos', miembros: ['u1'] },
  { _id: 'c3', nombre: 'videojuegos', descripcion: 'Torneos y partidas de fin de semana', miembros: [] }
];

const MOCK_POSTS = [
  {
    _id: 'p1',
    titulo: '¿Cómo escribir canciones de Rock Gothic?',
    contenido: 'Les comparto una progresión en tonalidad menor con séptimas y novenas para dar ambiente oscuro.',
    usuarioId: { _id: 'u1', username: 'estudiante_demo', rol: 'administrador' },
    comunidadId: { _id: 'c1', nombre: 'rock' },
    score: 12,
    userVote: 1,
    commentCount: 2,
    fechaCreacion: new Date().toISOString()
  },
  {
    _id: 'p2',
    titulo: 'Duda con Angular 21 y Signals',
    contenido: '¿Cuál es la mejor forma de manejar un estado derivado sin afectar el rendimiento?',
    usuarioId: { _id: 'u2', username: 'juan_perez', rol: 'usuario' },
    comunidadId: { _id: 'c2', nombre: 'programacion' },
    score: 5,
    userVote: 0,
    commentCount: 0,
    fechaCreacion: new Date().toISOString()
  }
];

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  const ENABLE_MOCK = true;

  if (!ENABLE_MOCK) {
    return next(req);
  }

  const { url, method } = req;

  if (url.includes('/api/auth/login') || url.includes('/api/auth/register')) {
    return of(new HttpResponse({
      status: 200,
      body: { token: 'mock-jwt-token-xyz', user: MOCK_USER }
    }));
  }

  if (url.includes('/api/communities')) {
    if (method === 'POST') {
      const body = req.body as any;
      const newComm = { _id: 'c_' + Date.now(), nombre: body.nombre, descripcion: body.descripcion || '', miembros: ['u1'] };
      MOCK_COMMUNITIES.push(newComm);
      return of(new HttpResponse({ status: 201, body: newComm }));
    }
    return of(new HttpResponse({ status: 200, body: MOCK_COMMUNITIES }));
  }

  if (url.includes('/api/posts')) {
    if (method === 'POST' && url.includes('/vote')) {
      return of(new HttpResponse({ status: 200, body: { score: 13, userVote: 1 } }));
    }
    if (method === 'POST') {
      const body = req.body as any;
      const newPost = {
        _id: 'p_' + Date.now(),
        titulo: body.titulo,
        contenido: body.contenido,
        usuarioId: MOCK_USER,
        comunidadId: { _id: body.comunidadId, nombre: 'comunidad_demo' },
        score: 0,
        userVote: 0,
        commentCount: 0,
        fechaCreacion: new Date().toISOString()
      };
      MOCK_POSTS.unshift(newPost);
      return of(new HttpResponse({ status: 201, body: newPost }));
    }
    if (method === 'DELETE') {
      return of(new HttpResponse({ status: 200, body: { message: 'Publicación eliminada' } }));
    }
    return of(new HttpResponse({ status: 200, body: MOCK_POSTS }));
  }

  if (url.includes('/api/comments')) {
    return of(new HttpResponse({ status: 200, body: [] }));
  }

  return next(req);
};
