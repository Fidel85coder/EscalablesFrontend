import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Comment } from '../models/comment';
import {PostService} from './post.service';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private http = inject(HttpClient);
  private postService = inject(PostService);
  private apiUrl = 'http://localhost:3000/api/comments';

  commentsByPost = signal<Record<string, Comment[]>>({});

  getCommentsByPost(postId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/post/${postId}`).pipe(
      tap(list => {
        this.commentsByPost.update(map => ({ ...map, [postId]: list }));
      })
    );
  }

  createComment(commentData: { contenido: string; postId: string; comentarioPadreId?: string }): Observable<Comment> {
    return this.http.post<Comment>(this.apiUrl, commentData).pipe(
      tap(() => {
        this.postService.posts.update(posts =>
          posts.map(p => {
            if (p._id === commentData.postId) {
              return { ...p, commentCount: (p.commentCount || 0) + 1 };
            }
            return p;
          })
        );
      })
    );
  }

  deleteComment(id: string, postId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.getCommentsByPost(postId).subscribe();
      })
    );
  }
}
