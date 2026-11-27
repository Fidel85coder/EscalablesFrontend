import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { PostService } from './services/post.service';
import { CommunityService } from './services/community.service';
import {HeaderComponent} from './components/header.component/header.component';
import {LoginModalComponent} from './components/login-modal.component/login-modal.component';
import {RegisterModalComponent} from './components/register-modal.component/register-modal.component';
import {CreatePostModalComponent} from './components/create-post-modal.component/create-post-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HeaderComponent,
    LoginModalComponent,
    RegisterModalComponent,
    CreatePostModalComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  private postService = inject(PostService);
  private communityService = inject(CommunityService);
  private router = inject(Router);

  showLoginModal = signal<boolean>(false);
  showRegisterModal = signal<boolean>(false);
  showCreatePostModal = signal<boolean>(false);

  openLogin(): void {
    this.showLoginModal.set(true);
  }
  closeLogin(): void {
    this.showLoginModal.set(false);
  }

  openRegister(): void {
    this.showRegisterModal.set(true);
  }
  closeRegister(): void {
    this.showRegisterModal.set(false);
  }

  openCreatePost(): void {
    this.showCreatePostModal.set(true);
  }
  closeCreatePost(): void {
    this.showCreatePostModal.set(false);
  }

  onPostCreated(): void {
    const activeCommunity = this.communityService.selectedCommunity();
    if (this.postService.currentSort() !== 'new') {
      this.postService
        .getPosts(this.postService.currentSort(), activeCommunity?._id, 1, false)
        .subscribe();
    }
  }

  onSearch(term: string): void {
    this.postService.searchTerm.set(term);
    const currentPath = this.router.url.split('?')[0];
    if (currentPath !== '/') {
      this.router.navigate(['/']);
    }
  }
}
