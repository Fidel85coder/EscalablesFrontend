import { Component, input, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Post } from '../../models/post';
import { PostService } from '../../services/post.service';
import { AuthService } from '../../services/auth.service';
import {CommentListComponent} from '../comment-list.component/comment-list.component';

@Component({
  selector: 'app-post-item',
  standalone: true,
  imports: [CommonModule, CommentListComponent],
  templateUrl: './post-item.component.html',
  styleUrls: ['./post-item.component.css']
})
export class PostItemComponent {
  post = input.required<Post>();

  protected postService = inject(PostService);
  protected authService = inject(AuthService);

  showComments = signal<boolean>(false);

  scoreClass = computed(() => {
    const score = this.post().score || 0;
    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return '';
  });

  canDelete = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return false;
    const authorId = typeof this.post().usuarioId === 'object'
      ? (this.post().usuarioId as any)._id
      : this.post().usuarioId;
    return user._id === authorId || user.rol === 'administrador';
  });

  toggleComments(): void {
    this.showComments.update(v => !v);
  }

  vote(tipo: number): void {
    if (!this.authService.isAuthenticated()) {
      alert('Inicia sesión para poder votar.');
      return;
    }
    if (this.post()._id) {
      this.postService.vote(this.post()._id!, tipo).subscribe();
    }
  }

  deletePost(): void {
    if (confirm('¿Eliminar esta publicación?') && this.post()._id) {
      this.postService.deletePost(this.post()._id!).subscribe();
    }
  }

  getAuthorName(): string {
    return typeof this.post().usuarioId === 'object'
      ? (this.post().usuarioId as any).username
      : 'Usuario';
  }

  getCommunityName(): string {
    return typeof this.post().comunidadId === 'object'
      ? (this.post().comunidadId as any).nombre
      : this.post().comunidadId;
  }
}
