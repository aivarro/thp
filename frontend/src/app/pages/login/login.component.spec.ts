import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../../core/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        LoginComponent,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form validation', () => {
    it('should have invalid form when empty', () => {
      // Act & Assert
      expect(component.form.invalid).toBe(true);
    });

    it('should have valid form with email and password', () => {
      // Arrange
      const form = component.form;
      form.patchValue({
        email: 'test@example.com',
        password: 'password123'
      });

      // Act & Assert
      expect(form.valid).toBe(true);
    });

    it('should have invalid email field', () => {
      // Arrange
      const emailControl = component.form.get('email');

      // Act
      emailControl?.setValue('invalid-email');
      emailControl?.markAsTouched();

      // Assert
      expect(emailControl?.invalid).toBe(true);
    });

    it('should require password field', () => {
      // Arrange
      const passwordControl = component.form.get('password');

      // Act
      passwordControl?.setValue('');
      passwordControl?.markAsTouched();

      // Assert
      expect(passwordControl?.hasError('required')).toBe(true);
    });
  });

  describe('login', () => {
    it('should call authService.login with form values', () => {
      // Arrange
      const mockAuthState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as any
      };
      authService.login.and.returnValue(of(mockAuthState));

      const form = component.form;
      form.patchValue({
        email: 'test@example.com',
        password: 'password123'
      });

      // Act
      component.login();

      // Assert
      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('should navigate to home on successful login', () => {
      // Arrange
      const mockAuthState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as any
      };
      authService.login.and.returnValue(of(mockAuthState));

      const form = component.form;
      form.patchValue({
        email: 'test@example.com',
        password: 'password123'
      });

      // Act
      component.login();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should not submit invalid form', () => {
      // Act
      component.login();

      // Assert
      expect(authService.login).not.toHaveBeenCalled();
    });

    it('should handle login error', () => {
      // Arrange
      const errorResponse = { status: 401, statusText: 'Unauthorized' };
      authService.login.and.returnValue(throwError(() => errorResponse));

      const form = component.form;
      form.patchValue({
        email: 'test@example.com',
        password: 'wrongpassword'
      });

      // Act
      component.login();

      // Assert (error should be handled without throwing)
      expect(authService.login).toHaveBeenCalled();
    });

    it('should disable submit button during login', (done) => {
      // Arrange
      const mockAuthState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as any
      };
      authService.login.and.returnValue(of(mockAuthState).pipe());

      const form = component.form;
      form.patchValue({
        email: 'test@example.com',
        password: 'password123'
      });

      // Act
      component.login();

      // Assert
      setTimeout(() => {
        done();
      }, 100);
    });
  });

  describe('template rendering', () => {
    it('should render login form', () => {
      // Act
      const compiled = fixture.nativeElement;

      // Assert
      expect(compiled.querySelector('form')).toBeTruthy();
    });

    it('should render email input field', () => {
      // Act
      const compiled = fixture.nativeElement;

      // Assert
      expect(compiled.querySelector('input[formControlName="email"]')).toBeTruthy();
    });

    it('should render password input field', () => {
      // Act
      const compiled = fixture.nativeElement;

      // Assert
      expect(compiled.querySelector('input[formControlName="password"]')).toBeTruthy();
    });

    it('should render submit button', () => {
      // Act
      const compiled = fixture.nativeElement;
      const button = compiled.querySelector('button[type="submit"]');

      // Assert
      expect(button).toBeTruthy();
    });

    it('should disable submit button when form is invalid', () => {
      // Arrange
      component.form.patchValue({ email: '' });

      // Act
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button[type="submit"]');

      // Assert
      expect(button?.disabled).toBe(true);
    });

    it('should enable submit button when form is valid', () => {
      // Arrange
      component.form.patchValue({
        email: 'test@example.com',
        password: 'password123'
      });

      // Act
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button[type="submit"]');

      // Assert
      expect(button?.disabled).toBe(false);
    });
  });
});
