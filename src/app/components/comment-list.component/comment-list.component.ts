import { Component, input, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommentService } from '../../services/comment.service';
import { AuthService } from '../../services/auth.service';
import { Comment } from '../../models/comment';

@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './comment-list.component.html',
  styleUrls: ['./comment-list.component.css']
})
export class CommentListComponent implements OnInit {
  postId = input.required<string>();

  private fb = inject(FormBuilder);
  protected commentService = inject(CommentService);
  protected authService = inject(AuthService);

  activeReplyId = signal<string | null>(null);

  mainCommentForm = this.fb.group({
    contenido: ['', Validators.required]
  });

  replyForm = this.fb.group({
    contenido: ['', Validators.required]
  });

  ngOnInit(): void {
    this.commentService.getCommentsByPost(this.postId()).subscribe();
  }

  get comments(): Comment[] {
    return this.commentService.commentsByPost()[this.postId()] || [];
  }

  get rootComments(): Comment[] {
    return this.comments.filter(c => !c.comentarioPadreId);
  }

  getReplies(parentId: string): Comment[] {
    return this.comments.filter(c => c.comentarioPadreId === parentId);
  }

  submitMainComment(): void {
    if (this.mainCommentForm.invalid) return;

    this.commentService.createComment({
      postId: this.postId(),
      contenido: this.mainCommentForm.value.contenido!
    }).subscribe({
      next: () => this.mainCommentForm.reset()
    });
  }

  submitReply(parentId: string): void {
    if (this.replyForm.invalid) return;

    this.commentService.createComment({
      postId: this.postId(),
      comentarioPadreId: parentId,
      contenido: this.replyForm.value.contenido!
    }).subscribe({
      next: () => {
        this.replyForm.reset();
        this.activeReplyId.set(null);
      }
    });
  }

  toggleReplyBox(commentId: string): void {
    if (this.activeReplyId() === commentId) {
      this.activeReplyId.set(null);
    } else {
      this.activeReplyId.set(commentId);
      this.replyForm.reset();
    }
  }

  canDelete(comment: Comment): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    const authorId = typeof comment.usuarioId === 'object'
      ? (comment.usuarioId as any)._id
      : comment.usuarioId;
    return user._id === authorId || user.rol === 'administrador';
  }

  deleteComment(id: string): void {
    if (confirm('¿Eliminar este comentario?')) {
      this.commentService.deleteComment(id, this.postId()).subscribe();
    }
  }

  getAuthorName(comment: Comment): string {
    return typeof comment.usuarioId === 'object'
      ? (comment.usuarioId as any).username
      : 'Usuario';
  }

  getAuthorInitial(comment: Comment): string {
    return this.getAuthorName(comment)[0]?.toUpperCase() || '?';
  }
}
