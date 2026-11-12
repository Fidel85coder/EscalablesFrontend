import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Post } from '../../models/post';
import { PostService } from '../../services/post.service';

@Component({
  selector: 'app-edit-post-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-post-modal.component.html',
  styleUrl: './edit-post-modal.component.css'
})
export class EditPostModalComponent implements OnInit {
  post = input.required<Post>();
  closed = output<void>();

  protected postService = inject(PostService);

  titulo = '';
  contenido = '';
  loading = signal<boolean>(false);

  ngOnInit(): void {
    if (this.post()) {
      this.titulo = this.post().titulo;
      this.contenido = this.post().contenido;
    }
  }

  onSubmit(): void {
    if (!this.titulo.trim() || !this.contenido.trim() || !this.post()._id) return;

    this.loading.set(true);
    this.postService.updatePost(this.post()._id!, {
      titulo: this.titulo.trim(),
      contenido: this.contenido.trim()
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.closed.emit();
      },
      error: (err) => {
        this.loading.set(false);
        alert(err.error?.message || 'Error al actualizar la publicación');
      }
    });
  }
}
