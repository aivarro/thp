import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { Subject, catchError, debounceTime, distinctUntilChanged, map, merge, of, startWith, switchMap, takeUntil, tap, withLatestFrom } from 'rxjs';
import { EmployeeService } from '../../core/employee.service';
import { Employee } from '../../core/models';
import { EmployeeDialogComponent } from '../../components/employee-dialog/employee-dialog.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIf,
    NgFor,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatDialogModule,
    MatChipsModule
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit, OnDestroy {
  readonly displayedColumns = ['name', 'email', 'role', 'comment', 'actions'];
  readonly searchControl = new FormControl('', { nonNullable: true });

  employees: Employee[] = [];
  loading = true;
  error: string | null = null;

  private readonly refresh$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly employeeService: EmployeeService,
    private readonly snackBar: MatSnackBar,
    private readonly dialog: MatDialog
  ) {}

  ngOnInit(): void {
    const query$ = this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(250),
      distinctUntilChanged()
    );

    const load$ = merge(
      query$.pipe(map((query) => query)),
      this.refresh$.pipe(withLatestFrom(query$), map(([, query]) => query))
    ).pipe(
      tap(() => {
        this.loading = true;
        this.error = null;
      }),
      switchMap((query) =>
        this.employeeService.getEmployees(query).pipe(
          tap(() => (this.loading = false)),
          catchError(() => {
            this.loading = false;
            this.error = 'Andmete laadimine ebaonnestus.';
            return of([]);
          })
        )
      ),
      takeUntil(this.destroy$)
    );

    load$.subscribe({
      next: (employees) => {
        this.employees = employees;
      },
      error: () => {
        this.loading = false;
        this.error = 'Andmete laadimine ebaonnestus.';
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openCreate(): void {
    const dialogRef = this.dialog.open(EmployeeDialogComponent, {
      width: '520px',
      data: {}
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }
      this.employeeService.createEmployee(result).subscribe({
        next: () => {
          this.snackBar.open('Tootaja lisatud.', 'OK', { duration: 2500 });
          this.refresh();
        },
        error: (err) => {
          this.snackBar.open(err?.error?.message ?? 'Lisamine ebaonnestus.', 'OK', { duration: 3000 });
        }
      });
    });
  }

  openEdit(employee: Employee): void {
    const dialogRef = this.dialog.open(EmployeeDialogComponent, {
      width: '520px',
      data: { employee }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }

      const payload = {
        firstName: result.firstName,
        lastName: result.lastName,
        comment: result.comment,
        role: result.role
      };

      this.employeeService.updateEmployee(employee.id, payload).subscribe({
        next: () => {
          this.snackBar.open('Tootaja uuendatud.', 'OK', { duration: 2500 });
          this.refresh();
        },
        error: (err) => {
          this.snackBar.open(err?.error?.message ?? 'Uuendamine ebaonnestus.', 'OK', { duration: 3000 });
        }
      });
    });
  }

  deleteEmployee(employee: Employee): void {
    if (!window.confirm(`Kustutada tootaja ${employee.firstName} ${employee.lastName}?`)) {
      return;
    }

    this.employeeService.deleteEmployee(employee.id).subscribe({
      next: () => {
        this.snackBar.open('Tootaja kustutatud.', 'OK', { duration: 2500 });
        this.refresh();
      },
      error: (err) => {
        this.snackBar.open(err?.error?.message ?? 'Kustutamine ebaonnestus.', 'OK', { duration: 3000 });
      }
    });
  }

  refresh(): void {
    this.refresh$.next();
  }
}
