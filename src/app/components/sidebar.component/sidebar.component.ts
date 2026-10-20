import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommunityService } from '../../services/community.service';
import { AuthService } from '../../services/auth.service';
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

  showModal = signal<boolean>(false);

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
