import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Employee, Role } from '../../core/models';

export interface EmployeeDialogData {
  employee?: Employee;
}

@Component({
  selector: 'app-employee-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './employee-dialog.component.html',
  styleUrl: './employee-dialog.component.scss'
})
export class EmployeeDialogComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<EmployeeDialogComponent>);
  readonly data = inject<EmployeeDialogData>(MAT_DIALOG_DATA);

  readonly roles: Role[] = ['ADMIN', 'BASIC'];
  readonly isEdit = !!this.data.employee;

  readonly form = this.formBuilder.nonNullable.group({
    firstName: [this.data.employee?.firstName ?? '', [Validators.required, Validators.maxLength(100)]],
    lastName: [this.data.employee?.lastName ?? '', [Validators.required, Validators.maxLength(100)]],
    comment: [this.data.employee?.comment ?? '', [Validators.maxLength(500)]],
    role: [this.data.employee?.role ?? 'BASIC', [Validators.required]],
    password: ['', this.isEdit ? [] : [Validators.required, Validators.minLength(4)]]
  });

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.form.invalid) {
      return;
    }
    this.dialogRef.close(this.form.getRawValue());
  }
}
