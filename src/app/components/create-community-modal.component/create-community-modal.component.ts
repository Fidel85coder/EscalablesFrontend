import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommunityService } from '../../services/community.service';
import { Community } from '../../models/community';

@Component({
  selector: 'app-create-community-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-community-modal.component.html',
  styleUrls: ['./create-community-modal.component.css']
})
export class CreateCommunityModalComponent {
  private fb = inject(FormBuilder);
  private communityService = inject(CommunityService);

  closed = output<void>();
  communityCreated = output<Community>();

  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

  communityForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required, Validators.maxLength(300)]]
  });

  close(): void {
    this.closed.emit();
  }

  onSubmit(): void {
    if (this.communityForm.invalid) {
      this.communityForm.markAllAsTouched();
      return;
    }

    const rawName = this.communityForm.value.nombre || '';
    const cleanName = rawName.trim().replace(/^r\//, '');

    this.isLoading.set(true);
    this.errorMessage.set('');

    const newCommunityPayload = {
      nombre: cleanName,
      descripcion: this.communityForm.value.descripcion?.trim() || ''
    };

    this.communityService.createCommunity(newCommunityPayload).subscribe({
      next: (createdCommunity) => {
        this.isLoading.set(false);
        this.communityCreated.emit(createdCommunity);
        this.close();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Error al crear la comunidad.');
      }
    });
  }
}
