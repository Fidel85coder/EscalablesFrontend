import { Component, input, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Post } from '../../models/post';
import { PostService } from '../../services/post.service';
import { AuthService } from '../../services/auth.service';
import { CommentListComponent } from '../comment-list.component/comment-list.component';
import { EditPostModalComponent } from '../edit-post-modal.component/edit-post-modal.component';

@Component({
  selector: 'app-post-item',
  standalone: true,
  imports: [CommonModule, CommentListComponent, EditPostModalComponent],
  templateUrl: './post-item.component.html',
  styleUrls: ['./post-item.component.css'],
})
export class PostItemComponent {
  post = input.required<Post>();

  protected postService = inject(PostService);
  protected authService = inject(AuthService);

  showComments = signal<boolean>(false);
  showEditModal = signal<boolean>(false);

  scoreClass = computed(() => {
    const score = this.post().score || 0;
    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return '';
  });

  canDelete = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return false;

    const author = this.post().usuarioId;
    const authorId = author && typeof author === 'object' ? author._id : author;

    return String(authorId) === String(user._id) || user.rol === 'administrador';
  });

  canEdit = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return false;

    const author = this.post().usuarioId;
    const authorId = author && typeof author === 'object' ? author._id : author;

    return String(authorId) === String(user._id);
  });

  toggleComments(): void {
    this.showComments.update((v) => !v);
  }

  vote(tipo: number): void {
    if (!this.authService.isAuthenticated()) {
      alert('Inicia sesión para poder votar.');
      return;
    }
    const postId = this.post()._id;
    if (postId) {
      this.postService.vote(postId, tipo).subscribe();
    }
  }

  deletePost(): void {
    const postId = this.post()._id;
    if (confirm('¿Eliminar esta publicación?') && postId) {
      this.postService.deletePost(postId).subscribe();
    }
  }

  editPost(): void {
    this.showEditModal.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
  }

  getAuthorName(): string {
    const author = this.post().usuarioId;
    return author && typeof author === 'object' ? author.username : 'Usuario';
  }

  getCommunityName(): string {
    const comm = this.post().comunidadId;
    return comm && typeof comm === 'object' ? comm.nombre : String(comm || 'Comunidad');
  }
}
