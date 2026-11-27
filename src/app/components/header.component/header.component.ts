import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommunityService } from '../../services/community.service';
import { PostService } from '../../services/post.service';
import { Community } from '../../models/community';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  protected authService = inject(AuthService);
  protected communityService = inject(CommunityService);
  protected postService = inject(PostService);

  openLogin = output<void>();
  openRegister = output<void>();
  openCreatePost = output<void>();
  searchChanged = output<string>();

  searchResults = signal<Community[]>([]);
  showResults = signal<boolean>(false);

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value;
    this.postService.searchTerm.set(term);
    this.searchChanged.emit(term);

    if (!term || !term.trim()) {
      this.searchResults.set([]);
      this.showResults.set(false);
      return;
    }

    this.communityService.searchCommunities(term.trim()).subscribe(list => {
      this.searchResults.set(list);
      this.showResults.set(true);
    });
  }

  submitSearch(): void {
    this.searchChanged.emit(this.postService.searchTerm());
    this.showResults.set(false);
  }

  isMember(community: Community): boolean {
    const user = this.authService.currentUser();
    if (!user || !user._id || !community.miembros) return false;

    const userId = String(user._id);
    return community.miembros.some(member => {
      const memberId = typeof member === 'object' && member !== null && '_id' in member
        ? member._id
        : member;
      return String(memberId) === userId;
    });
  }

  toggleJoin(communityId: string | undefined, event: Event): void {
    event.stopPropagation();
    if (!communityId) return;

    if (!this.authService.isAuthenticated()) {
      alert('Debes iniciar sesión para unirte a una comunidad.');
      return;
    }
    this.communityService.toggleJoin(communityId).subscribe();
  }

  closeSearch(): void {
    setTimeout(() => this.showResults.set(false), 200);
  }
}
