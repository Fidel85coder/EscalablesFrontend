import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { AdminDashboardComponent } from './components/admin-dashboard.component/admin-dashboard.component';
import { HomeComponent } from './components/home.component/home.component';
import { authGuard } from './guards/auth.guard';
import { ProfileComponent } from './components/profile.component/profile.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
