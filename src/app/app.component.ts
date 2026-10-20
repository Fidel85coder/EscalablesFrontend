import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from './services/post.service';
import {HeaderComponent} from './components/header.component/header.component';
import {SidebarComponent} from './components/sidebar.component/sidebar.component';
import {FeedComponent} from './components/feed.component/feed.component';
import {LoginModalComponent} from './components/login-modal.component/login-modal.component';
import {RegisterModalComponent} from './components/register-modal.component/register-modal.component';
import {CreatePostModalComponent} from './components/create-post-modal.component/create-post-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    SidebarComponent,
    FeedComponent,
    LoginModalComponent,
    RegisterModalComponent,
    CreatePostModalComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  private postService = inject(PostService);

  showLoginModal = signal<boolean>(false);
  showRegisterModal = signal<boolean>(false);
  showCreatePostModal = signal<boolean>(false);

  openLogin(): void { this.showLoginModal.set(true); }
  closeLogin(): void { this.showLoginModal.set(false); }

  openRegister(): void { this.showRegisterModal.set(true); }
  closeRegister(): void { this.showRegisterModal.set(false); }

  openCreatePost(): void { this.showCreatePostModal.set(true); }
  closeCreatePost(): void { this.showCreatePostModal.set(false); }

  onPostCreated(): void {
    this.postService.getPosts().subscribe();
  }

  onSearch(term: string): void {
    this.postService.getPosts('hot', undefined).subscribe();
  }
}
