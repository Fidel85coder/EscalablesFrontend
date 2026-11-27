import { Component, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { PostService, PostSort } from '../../services/post.service';
import { PostItemComponent } from '../post-item.component/post-item.component';
import { AuthService } from '../../services/auth.service';
import { CommunityService } from '../../services/community.service';
import { Post } from '../../models/post';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, PostItemComponent],
  templateUrl: './feed.component.html',
  styleUrls: ['./feed.component.css']
})
export class FeedComponent {
  protected postService = inject(PostService);
  protected authService = inject(AuthService);
  protected communityService = inject(CommunityService);

  currentSort = this.postService.currentSort;
  selectedCommunity = this.communityService.selectedCommunity;

  constructor() {
    effect(onCleanup => {
      const sort = this.currentSort();
      const communityId = this.selectedCommunity()?._id;
      const searchTerm = this.postService.searchTerm();
      let subscription: Subscription | undefined;
      const timer = setTimeout(() => {
        subscription = this.postService.getPosts(sort, communityId, 1, false).subscribe();
      }, searchTerm.trim() ? 300 : 0);
      onCleanup(() => {
        clearTimeout(timer);
        subscription?.unsubscribe();
      });
    });
  }

  clearSearch(): void {
    this.postService.searchTerm.set('');
  }

  setSort(sort: PostSort): void {
    this.currentSort.set(sort);
  }

  loadMore(): void {
    const activeCommunity = this.selectedCommunity();
    this.postService.getPosts(
      this.currentSort(),
      activeCommunity?._id,
      this.postService.currentPage() + 1,
      true
    ).subscribe();
  }

  filteredPosts = computed(() => this.postService.posts());

  canManage(post: Post): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;

    const authorId =
      post.usuarioId && typeof post.usuarioId === 'object' ? post.usuarioId._id : post.usuarioId;
    const isAuthor = String(authorId) === String(user._id);
    const isAdmin = user.rol === 'administrador';

    return isAuthor || isAdmin;
  }

  deletePost(postId: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta publicación?')) {
      this.postService.deletePost(postId).subscribe();
    }
  }
}
