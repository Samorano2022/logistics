import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">FLEET REGISTRY</p>
        <h1>Fleet Management</h1>
        <p>Manage delivery motorcycles, vans, and trucks across service zones.</p>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <div class="ui-card">
        <div class="ui-table-wrap">
          <table class="ui-table">
            <thead>
              <tr>
                <th>Registration</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Assigned Driver</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (veh of store.vehicles(); track veh.id) {
                <tr>
                  <td><strong>{{ veh.registrationNumber }}</strong></td>
                  <td>{{ veh.vehicleType }}</td>
                  <td>{{ veh.capacityKg }} kg</td>
                  <td>{{ veh.assignedDriverName || 'Unassigned' }}</td>
                  <td>
                    <span class="ui-badge" [ngClass]="veh.status === 'ACTIVE' ? 'success' : 'warning'">
                      {{ veh.status }}
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <form class="ui-card add-vehicle" [formGroup]="form" (ngSubmit)="addVehicle()">
        <h2>Register Vehicle</h2>
        <div class="ui-form-grid">
          <label class="ui-field full">
            Registration plate
            <input class="ui-input" formControlName="registrationNumber" placeholder="e.g. LND-320XY">
          </label>
          <label class="ui-field">
            Vehicle type
            <select class="ui-select" formControlName="vehicleType">
              <option value="MOTORCYCLE">Motorcycle</option>
              <option value="VAN">Van</option>
              <option value="TRUCK">Truck</option>
            </select>
          </label>
          <label class="ui-field">
            Capacity (kg)
            <input class="ui-input" type="number" formControlName="capacityKg">
          </label>
        </div>

        @if (addedNotice()) {
          <div class="ui-alert success">{{ addedNotice() }}</div>
        }

        <button type="submit" class="btn-primary">Add to fleet</button>
      </form>
    </div>
  `,
  styles: [`
    .add-vehicle {
      display: grid;
      gap: 14px;
    }

    .add-vehicle h2 {
      margin: 0;
      font-size: 18px;
      color: var(--ink);
    }
  `],
})
export class AdminFleetComponent {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(PlatformStoreService);
  readonly addedNotice = signal('');

  readonly form = this.fb.nonNullable.group({
    registrationNumber: ['', Validators.required],
    vehicleType: ['VAN' as 'MOTORCYCLE' | 'VAN' | 'TRUCK', Validators.required],
    capacityKg: [600, [Validators.required, Validators.min(10)]],
  });

  addVehicle() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.store.addVehicle({
      registrationNumber: raw.registrationNumber.toUpperCase(),
      vehicleType: raw.vehicleType,
      capacityKg: Number(raw.capacityKg),
      status: 'ACTIVE',
    });
    this.addedNotice.set(`Vehicle ${raw.registrationNumber.toUpperCase()} added to fleet.`);
    this.form.reset({ registrationNumber: '', vehicleType: 'VAN', capacityKg: 600 });
  }
}
