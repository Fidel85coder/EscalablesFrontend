import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommunityService } from '../../services/community.service';
import { AuthService } from '../../services/auth.service';
import { PostService } from '../../services/post.service';
import { CreateCommunityModalComponent } from '../create-community-modal.component/create-community-modal.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, CreateCommunityModalComponent],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  protected communityService = inject(CommunityService);
  protected authService = inject(AuthService);
  private postService = inject(PostService);

  showModal = signal<boolean>(false);
  filteredCommunities = computed(() => {
    const term = this.postService.searchTerm().trim().toLocaleLowerCase();
    const communities = this.communityService.myCommunities();
    if (!term) return communities;

    return communities.filter(community =>
      `${community.nombre} ${community.descripcion}`.toLocaleLowerCase().includes(term)
    );
  });

  ngOnInit(): void {
    this.communityService.getCommunities().subscribe();
  }

  openCreateModal(): void {
    if (!this.authService.isAuthenticated()) {
      alert('Debes iniciar sesión para crear una comunidad.');
      return;
    }
    this.showModal.set(true);
  }

  closeCreateModal(): void {
    this.showModal.set(false);
  }

  onCommunityCreated(): void {
    this.closeCreateModal();
    this.communityService.getCommunities().subscribe();
  }
}
