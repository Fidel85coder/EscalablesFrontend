import { Component, inject, signal, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { PostService } from '../../services/post.service';
import { CommunityService } from '../../services/community.service';

@Component({
  selector: 'app-create-post-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-post-modal.component.html'
})
export class CreatePostModalComponent implements OnInit {
  private fb = inject(FormBuilder);
  private postService = inject(PostService);
  protected communityService = inject(CommunityService);

  closed = output<void>();
  postCreated = output<void>();

  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

  postForm = this.fb.nonNullable.group({
    comunidadId: ['', Validators.required],
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    contenido: ['', Validators.required]
  });

  ngOnInit(): void {
    if (this.communityService.communities().length === 0) {
      this.communityService.getCommunities().subscribe();
    }
  }

  close(): void {
    this.closed.emit();
  }

  onSubmit(): void {
    if (this.postForm.invalid) {
      this.postForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.postService.createPost(this.postForm.getRawValue()).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.postCreated.emit();
        this.close();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Error al crear la publicación.');
      }
    });
  }
}
