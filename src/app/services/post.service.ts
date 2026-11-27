import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { CreatePostInput, Post } from '../models/post';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/posts';

  posts = signal<Post[]>([]);

  getPosts(sort: string = 'hot', communityId?: string): Observable<Post[]> {
    let params = new HttpParams().set('sort', sort);
    if (communityId) {
      params = params.set('communityId', communityId);
    }

    return this.http.get<Post[]>(this.apiUrl, { params }).pipe(
      tap(data => {
        const sortedPosts = this.sortPosts(data, sort);
        this.posts.set(sortedPosts);
      })
    );
  }

  createPost(post: CreatePostInput): Observable<Post> {
    return this.http.post<Post>(this.apiUrl, post).pipe(
      tap(newPost => {
        this.posts.update(list => [newPost, ...list]);
      })
    );
  }

  deletePost(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.posts.update(list => list.filter(p => p._id !== id));
      })
    );
  }

  vote(postId: string, tipo: number): Observable<{ score: number; userVote: number }> {
    return this.http.post<{ score: number; userVote: number }>(`${this.apiUrl}/${postId}/vote`, { tipo }).pipe(
      tap(res => {
        this.posts.update(list =>
          list.map(p => {
            if (p._id === postId) {
              return { ...p, score: res.score, userVote: res.userVote };
            }
            return p;
          })
        );
      })
    );
  }

  private sortPosts(list: Post[], sort: string): Post[] {
    const postsCopy = [...list];

    if (sort === 'new') {
      return postsCopy.sort((a, b) => {
        const timeA = new Date(a.fechaCreacion || 0).getTime();
        const timeB = new Date(b.fechaCreacion || 0).getTime();
        return timeB - timeA;
      });
    }

    if (sort === 'top') {
      return postsCopy.sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    return postsCopy.sort((a, b) => {
      const now = Date.now();
      const timeA = new Date(a.fechaCreacion || now).getTime();
      const timeB = new Date(b.fechaCreacion || now).getTime();

      const hoursA = (now - timeA) / (1000 * 60 * 60);
      const hoursB = (now - timeB) / (1000 * 60 * 60);

      const scoreA = (a.score || 0) + 10 / (hoursA + 2);
      const scoreB = (b.score || 0) + 10 / (hoursB + 2);

      return scoreB - scoreA;
    });
  }
  updatePost(id: string, data: { titulo: string; contenido: string }): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/${id}`, data).pipe(
      tap(updatedPost => {
        this.posts.update(list =>
          list.map(p => (p._id === id ? { ...p, ...updatedPost } : p))
        );
      })
    );
  }
}
