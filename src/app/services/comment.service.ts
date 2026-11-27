import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Comment } from '../models/comment';
import { PostService } from './post.service';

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

  createComment(commentData: {
    contenido: string;
    postId: string;
    comentarioPadreId?: string;
  }): Observable<Comment> {
    return this.http.post<Comment>(this.apiUrl, commentData).pipe(
      tap(comment => {
        this.commentsByPost.update(map => ({
          ...map,
          [commentData.postId]: [...(map[commentData.postId] || []), comment]
        }));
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

  deleteComment(id: string, postId: string): Observable<{ message: string; deletedCount: number }> {
    return this.http.delete<{ message: string; deletedCount: number }>(`${this.apiUrl}/${id}`).pipe(
      tap(response => {
        const comments = this.commentsByPost()[postId] || [];
        const removedIds = new Set([id]);
        let foundDescendant = true;

        while (foundDescendant) {
          foundDescendant = false;
          for (const comment of comments) {
            if (
              comment.comentarioPadreId &&
              removedIds.has(comment.comentarioPadreId) &&
              !removedIds.has(comment._id)
            ) {
              removedIds.add(comment._id);
              foundDescendant = true;
            }
          }
        }

        this.commentsByPost.update(map => ({
          ...map,
          [postId]: (map[postId] || []).filter(comment => !removedIds.has(comment._id))
        }));
        this.postService.posts.update(posts =>
          posts.map(post => post._id === postId
            ? { ...post, commentCount: Math.max(0, (post.commentCount || 0) - response.deletedCount) }
            : post
          )
        );
      })
    );
  }
}
