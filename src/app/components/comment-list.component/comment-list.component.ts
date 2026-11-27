import { Component, OnInit, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CommentService } from '../../services/comment.service';
import { CommentNode } from '../../models/comment';
import { CommentItemComponent } from '../comment-item.component/comment-item.component';

@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommentItemComponent],
  templateUrl: './comment-list.component.html',
  styleUrls: ['./comment-list.component.css']
})
export class CommentListComponent implements OnInit {
  postId = input.required<string>();

  private fb = inject(FormBuilder);
  protected commentService = inject(CommentService);
  protected authService = inject(AuthService);

  mainCommentForm = this.fb.nonNullable.group({
    contenido: ['', Validators.required]
  });

  commentsTree = computed<CommentNode[]>(() => {
    const comments = this.commentService.commentsByPost()[this.postId()] || [];
    const nodes = new Map<string, CommentNode>();

    for (const comment of comments) {
      nodes.set(comment._id, { ...comment, replies: [] });
    }

    const roots: CommentNode[] = [];
    for (const comment of comments) {
      const node = nodes.get(comment._id);
      if (!node) continue;

      const parentId = comment.comentarioPadreId;
      const parent = parentId ? nodes.get(parentId) : undefined;
      if (parent) {
        parent.replies.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  });

  ngOnInit(): void {
    this.commentService.getCommentsByPost(this.postId()).subscribe();
  }

  pagination() {
    return this.commentService.paginationByPost()[this.postId()];
  }

  loadMore(): void {
    const pagination = this.pagination();
    if (!pagination?.hasMore || pagination.isLoading) return;

    this.commentService.getCommentsByPost(
      this.postId(),
      pagination.currentPage + 1,
      true
    ).subscribe();
  }

  submitMainComment(): void {
    const contenido = this.mainCommentForm.controls.contenido.value.trim();
    if (!contenido || this.mainCommentForm.invalid) return;

    this.commentService.createComment({
      postId: this.postId(),
      contenido
    }).subscribe({
      next: () => this.mainCommentForm.reset()
    });
  }

  deleteComment(id: string): void {
    if (confirm('¿Eliminar este comentario y sus respuestas?')) {
      this.commentService.deleteComment(id, this.postId()).subscribe();
    }
  }
}
