import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';
import { Comment } from '../models/comment';
import { PostService } from './post.service';

export interface CommentPage {
  comments: Comment[];
  totalRoots: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

interface CommentPagination {
  currentPage: number;
  totalRoots: number;
  totalPages: number;
  hasMore: boolean;
  isLoading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private http = inject(HttpClient);
  private postService = inject(PostService);
  private apiUrl = 'http://localhost:3000/api/comments';

  commentsByPost = signal<Record<string, Comment[]>>({});
  paginationByPost = signal<Record<string, CommentPagination>>({});

  getCommentsByPost(postId: string, page = 1, append = false): Observable<CommentPage> {
    const params = new HttpParams().set('page', page).set('limit', 20);
    this.paginationByPost.update(map => ({
      ...map,
      [postId]: { ...map[postId], isLoading: true }
    }));

    return this.http.get<CommentPage>(`${this.apiUrl}/post/${postId}`, { params }).pipe(
      tap(result => {
        this.commentsByPost.update(map => ({
          ...map,
          [postId]: append
            ? [...(map[postId] || []), ...result.comments]
            : result.comments
        }));
        this.paginationByPost.update(map => ({
          ...map,
          [postId]: {
            currentPage: result.page,
            totalRoots: result.totalRoots,
            totalPages: result.totalPages,
            hasMore: result.hasMore,
            isLoading: true
          }
        }));
      }),
      finalize(() => this.paginationByPost.update(map => ({
        ...map,
        [postId]: { ...map[postId], isLoading: false }
      })))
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
        if (!comment.comentarioPadreId) {
          this.paginationByPost.update(map => {
            const pagination = map[commentData.postId];
            if (!pagination) return map;

            const totalRoots = pagination.totalRoots + 1;
            const totalPages = Math.ceil(totalRoots / 20);
            return {
              ...map,
              [commentData.postId]: {
                ...pagination,
                totalRoots,
                totalPages,
                hasMore: pagination.currentPage < totalPages
              }
            };
          });
        }
        this.postService.posts.update(posts =>
          posts.map(p => {
            if (p._id === commentData.postId) {
              return { ...p, commentCount: (p.commentCount || 0) + 1 };
            }
            return p;
          })
        );
        this.postService.profilePosts.update(posts =>
          posts.map(post => post._id === commentData.postId
            ? { ...post, commentCount: (post.commentCount || 0) + 1 }
            : post
          )
        );
      })
    );
  }

  deleteComment(id: string, postId: string): Observable<{ message: string; deletedCount: number }> {
    return this.http.delete<{ message: string; deletedCount: number }>(`${this.apiUrl}/${id}`).pipe(
      tap(response => {
        const comments = this.commentsByPost()[postId] || [];
        const deletedRoot = comments.find(comment => comment._id === id && !comment.comentarioPadreId);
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
        if (deletedRoot) {
          this.paginationByPost.update(map => {
            const pagination = map[postId];
            if (!pagination) return map;

            const totalRoots = Math.max(0, pagination.totalRoots - 1);
            const totalPages = Math.ceil(totalRoots / 20);
            return {
              ...map,
              [postId]: {
                ...pagination,
                totalRoots,
                totalPages,
                hasMore: pagination.currentPage < totalPages
              }
            };
          });
        }
        this.postService.posts.update(posts =>
          posts.map(post => post._id === postId
            ? { ...post, commentCount: Math.max(0, (post.commentCount || 0) - response.deletedCount) }
            : post
          )
        );
        this.postService.profilePosts.update(posts =>
          posts.map(post => post._id === postId
            ? { ...post, commentCount: Math.max(0, (post.commentCount || 0) - response.deletedCount) }
            : post
          )
        );
      })
    );
  }
}
