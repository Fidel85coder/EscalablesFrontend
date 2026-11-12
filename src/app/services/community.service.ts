import {Injectable, inject, signal, computed} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Community } from '../models/community';
import {AuthService} from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CommunityService {
  private http = inject(HttpClient);
  private authService= inject(AuthService);
  private apiUrl = 'http://localhost:3000/api/communities';

  selectedCommunity = signal<Community | null>(null);
  communities = signal<Community[]>([]);

  getCommunityById(id: string): Observable<Community> {
    return this.http.get<Community>(`${this.apiUrl}/${id}`);
  }

  createCommunity(community: Partial<Community>): Observable<Community> {
    return this.http.post<Community>(this.apiUrl, community).pipe(
      tap(newComm => {
        this.communities.update(list => {
          if (list.some(c => c._id === newComm._id || c.nombre === newComm.nombre)) {
            return list;
          }
          return [...list, newComm];
        });
      })
    );
  }

  myCommunities = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return [];
    return this.communities().filter(c =>
      c.miembros?.some((m: any) => (m._id || m) === user._id)
    );
  });

  getCommunities(search?: string): Observable<Community[]> {
    const url = search ? `${this.apiUrl}?search=${encodeURIComponent(search)}` : this.apiUrl;
    return this.http.get<Community[]>(url).pipe(
      tap(list => this.communities.set(list))
    );
  }

  toggleJoin(communityId: string): Observable<{ joined: boolean; totalMembers: number }> {
    return this.http.post<{ joined: boolean; totalMembers: number }>(`${this.apiUrl}/${communityId}/join`, {}).pipe(
      tap(() => {
        this.getCommunities().subscribe();
      })
    );
  }

  searchCommunities(term: string): Observable<Community[]> {
    const url = `${this.apiUrl}?search=${encodeURIComponent(term)}`;
    return this.http.get<Community[]>(url);
  }

  selectCommunity(community: Community): void {
    this.selectedCommunity.set(community);
  }

  clearSelectedCommunity(): void {
    this.selectedCommunity.set(null);
  }
}
