import { Component } from '@angular/core';
import { FeedComponent } from '../feed.component/feed.component';
import { SidebarComponent } from '../sidebar.component/sidebar.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FeedComponent, SidebarComponent],
  template: `
    <div class="layout">
      <app-sidebar></app-sidebar>
      <app-feed></app-feed>

      <aside class="right-sidebar">
        <div class="card">
          <div class="card-header">Acerca de UniReddit</div>
          <div class="card-body" style="padding:14px;font-size:13px;color:var(--text-muted)">
            Plataforma de discusión universitaria. Crea comunidades, publica, comenta y vota.
          </div>
        </div>
      </aside>
    </div>
  `
})
export class HomeComponent {}
