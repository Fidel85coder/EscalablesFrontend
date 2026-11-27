import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../services/post.service';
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
export class FeedComponent implements OnInit {
  protected postService = inject(PostService);
  protected authService = inject(AuthService);
  protected communityService = inject(CommunityService);

  currentSort = signal<string>('hot');
  selectedCommunity = this.communityService.selectedCommunity;

  ngOnInit(): void {
    this.loadPosts();
  }

  setSort(sort: string): void {
    this.currentSort.set(sort);
    this.loadPosts();
  }

  loadPosts(): void {
    this.postService.getPosts(this.currentSort()).subscribe();
  }

  filteredPosts = computed(() => {
    const activeComm = this.selectedCommunity();
    const allPosts = this.postService.posts();

    if (!activeComm) return allPosts;

    return allPosts.filter(p => {
      const commId =
        p.comunidadId && typeof p.comunidadId === 'object' ? p.comunidadId._id : p.comunidadId;
      return String(commId) === String(activeComm._id);
    });
  });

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

  openEditModal(post: Post): void {

  }
}
