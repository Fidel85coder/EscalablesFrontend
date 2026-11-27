import { CommonModule } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentNode } from '../../models/comment';
import { AuthService } from '../../services/auth.service';
import { CommentService } from '../../services/comment.service';

@Component({
  selector: 'app-comment-item',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './comment-item.component.html',
  styleUrls: ['./comment-item.component.css'],
})
export class CommentItemComponent {
  comment = input.required<CommentNode>();
  postId = input.required<string>();
  deleteRequested = output<string>();

  private fb = inject(FormBuilder);
  private commentService = inject(CommentService);
  protected authService = inject(AuthService);

  replyForm = this.fb.nonNullable.group({
    contenido: ['', Validators.required],
  });
  replyFormVisible = signal(false);

  getAuthorName(): string {
    const author = this.comment().usuarioId;
    return typeof author === 'object' && author !== null ? author.username : 'Usuario';
  }

  getAuthorInitial(): string {
    return this.getAuthorName()[0]?.toUpperCase() || '?';
  }

  canDelete(): boolean {
    const user = this.authService.currentUser();
    const author = this.comment().usuarioId;
    if (!user) return false;

    const authorId = typeof author === 'object' && author !== null ? author._id : author;
    return user.rol === 'administrador' || (!!user._id && authorId === user._id);
  }

  toggleReplyForm(): void {
    this.replyFormVisible.update((visible) => !visible);
    this.replyForm.reset();
  }

  submitReply(): void {
    const comment = this.comment();
    const contenido = this.replyForm.controls.contenido.value.trim();
    if (!comment._id || !contenido || this.replyForm.invalid) return;

    this.commentService
      .createComment({
        postId: this.postId(),
        comentarioPadreId: comment._id,
        contenido,
      })
      .subscribe({
        next: () => {
          this.replyForm.reset();
          this.replyFormVisible.set(false);
        },
      });
  }

  requestDelete(): void {
    this.deleteRequested.emit(this.comment()._id);
  }
}
