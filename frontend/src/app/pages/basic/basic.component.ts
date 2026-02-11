import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmployeeService } from '../../core/employee.service';
import { Employee } from '../../core/models';

@Component({
  selector: 'app-basic-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIf,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './basic.component.html',
  styleUrl: './basic.component.scss'
})
export class BasicComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly snackBar = inject(MatSnackBar);

  loading = true;
  saving = false;
  error: string | null = null;
  employee: Employee | null = null;

  readonly form = this.formBuilder.nonNullable.group({
    comment: ['', [Validators.required, Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    this.employeeService.getMe().subscribe({
      next: (employee) => {
        this.employee = employee;
        this.form.patchValue({ comment: employee.comment ?? '' });
        this.loading = false;
      },
      error: () => {
        this.error = 'Profiili laadimine ebaonnestus.';
        this.loading = false;
      }
    });
  }

  save(): void {
    if (this.form.invalid || this.saving) {
      return;
    }

    this.saving = true;
    this.employeeService.updateMyComment(this.form.getRawValue().comment).subscribe({
      next: (employee) => {
        this.employee = employee;
        this.saving = false;
        this.snackBar.open('Kommentaar uuendatud.', 'OK', { duration: 2500 });
      },
      error: (err) => {
        this.saving = false;
        this.snackBar.open(err?.error?.message ?? 'Salvestamine ebaonnestus.', 'OK', { duration: 3000 });
      }
    });
  }
}
