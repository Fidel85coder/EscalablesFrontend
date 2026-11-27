import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AdminService, AdminRole } from '../../services/admin.service';
import { Observable } from 'rxjs';

type AdminTab = 'users' | 'communities' | 'posts';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent implements OnInit {
  protected readonly adminService = inject(AdminService);
  protected readonly authService = inject(AuthService);
  readonly activeTab = signal<AdminTab>('users');
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.loadTab('users');
  }

  loadTab(tab: AdminTab): void {
    this.activeTab.set(tab);
    this.errorMessage.set('');
    this.loading.set(true);

    const request: Observable<unknown> =
      tab === 'users'
        ? this.adminService.getUsers()
        : tab === 'communities'
          ? this.adminService.getCommunities()
          : this.adminService.getPosts();

    request.subscribe({
      error: () => {
        this.errorMessage.set('No se pudo cargar la información. Inténtalo de nuevo.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  isCurrentUser(userId: string): boolean {
    return userId === this.authService.currentUser()?._id;
  }

  toggleRole(userId: string, role: AdminRole): void {
    const newRole: AdminRole = role === 'administrador' ? 'usuario' : 'administrador';
    this.errorMessage.set('');
    this.adminService.updateUserRole(userId, newRole).subscribe({
      error: () => this.errorMessage.set('No se pudo cambiar el rol del usuario.'),
    });
  }

  removeUser(userId: string, username: string): void {
    if (!confirm(`¿Eliminar al usuario ${username} y sus publicaciones, comentarios y votos?`))
      return;

    this.errorMessage.set('');
    this.adminService.deleteUser(userId).subscribe({
      error: () => this.errorMessage.set('No se pudo eliminar el usuario.'),
    });
  }

  removeCommunity(communityId: string, name: string): void {
    if (!confirm(`¿Eliminar r/${name} y todo su contenido?`)) return;

    this.errorMessage.set('');
    this.adminService.deleteCommunity(communityId).subscribe({
      error: () => this.errorMessage.set('No se pudo eliminar la comunidad.'),
    });
  }

  removePost(postId: string, title: string): void {
    if (!confirm(`¿Eliminar la publicación "${title}" y sus comentarios y votos?`)) return;

    this.errorMessage.set('');
    this.adminService.deletePost(postId).subscribe({
      error: () => this.errorMessage.set('No se pudo eliminar la publicación.'),
    });
  }

  getCreatorName(creator: { username: string } | string | null): string {
    return typeof creator === 'object' && creator !== null ? creator.username : 'Usuario eliminado';
  }

  getAuthorName(author: { username: string } | string | null): string {
    return typeof author === 'object' && author !== null ? author.username : 'Usuario eliminado';
  }

  getCommunityName(community: { nombre: string } | string | null): string {
    return typeof community === 'object' && community !== null
      ? community.nombre
      : 'Comunidad eliminada';
  }
}
