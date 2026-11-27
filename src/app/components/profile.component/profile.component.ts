import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PostItemComponent } from '../post-item.component/post-item.component';
import { AuthService } from '../../services/auth.service';
import { PostService } from '../../services/post.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PostItemComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  protected authService = inject(AuthService);
  protected postService = inject(PostService);

  isLoading = signal(true);
  isSaving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  profileForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.minLength(8)]
  });

  ngOnInit(): void {
    this.userService.getMyProfile().subscribe({
      next: profile => {
        this.authService.updateCurrentUser(profile.user);
        this.postService.profilePosts.set(profile.posts);
        this.profileForm.patchValue({
          username: profile.user.username,
          email: profile.user.email,
          password: ''
        });
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('No se pudo cargar el perfil. Intenta de nuevo más tarde.');
        this.isLoading.set(false);
      }
    });
  }

  get user() {
    return this.authService.currentUser();
  }

  get userInitial(): string {
    return this.user?.username[0]?.toUpperCase() || '?';
  }

  saveProfile(): void {
    if (this.profileForm.invalid || this.isSaving()) return;

    const formValue = this.profileForm.getRawValue();
    const updates: { username: string; email: string; password?: string } = {
      username: formValue.username.trim(),
      email: formValue.email.trim()
    };
    if (formValue.password) {
      updates.password = formValue.password;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.userService.updateMyProfile(updates).subscribe({
      next: updatedUser => {
        this.authService.updateCurrentUser(updatedUser);
        this.profileForm.controls.password.reset('');
        this.successMessage.set('Tu perfil se actualizó correctamente.');
        this.isSaving.set(false);
      },
      error: error => {
        this.errorMessage.set(
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'No se pudo actualizar el perfil.'
        );
        this.isSaving.set(false);
      }
    });
  }
}
