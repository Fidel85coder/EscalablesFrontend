import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';
import { CreatePostInput, Post } from '../models/post';

export type PostSort = 'hot' | 'new' | 'top';

export interface PostPage {
  posts: Post[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/posts';

  posts = signal<Post[]>([]);
  profilePosts = signal<Post[]>([]);
  currentSort = signal<PostSort>('hot');
  currentPage = signal(1);
  totalPages = signal(1);
  hasMore = signal(false);
  isLoading = signal(false);
  searchTerm = signal('');

  getPosts(
    sort: PostSort = this.currentSort(),
    communityId?: string,
    page = 1,
    append = false
  ): Observable<PostPage> {
    let params = new HttpParams()
      .set('sort', sort)
      .set('page', page)
      .set('limit', 10);
    if (communityId) {
      params = params.set('comunidadId', communityId);
    }
    const search = this.searchTerm().trim();
    if (search) {
      params = params.set('search', search);
    }

    this.currentSort.set(sort);
    this.isLoading.set(true);

    return this.http.get<PostPage>(this.apiUrl, { params }).pipe(
      tap(result => {
        this.posts.update(posts => append ? [...posts, ...result.posts] : result.posts);
        this.currentPage.set(result.page);
        this.totalPages.set(result.totalPages);
        this.hasMore.set(result.hasMore);
      }),
      finalize(() => this.isLoading.set(false))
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
        this.profilePosts.update(list => list.filter(p => p._id !== id));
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
        this.profilePosts.update(list =>
          list.map(p => p._id === postId
            ? { ...p, score: res.score, userVote: res.userVote }
            : p
          )
        );
      })
    );
  }

  updatePost(id: string, data: { titulo: string; contenido: string }): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/${id}`, data).pipe(
      tap(updatedPost => {
        this.posts.update(list =>
          list.map(p => (p._id === id ? { ...p, ...updatedPost } : p))
        );
        this.profilePosts.update(list =>
          list.map(p => (p._id === id ? { ...p, ...updatedPost } : p))
        );
      })
    );
  }
}
