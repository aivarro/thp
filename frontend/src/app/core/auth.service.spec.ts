import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { API_BASE_URL } from './api-config';
import { Role } from './models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  describe('login', () => {
    it('should send login request and store auth state', (done) => {
      // Arrange
      const payload = { email: 'test@example.com', password: 'password' };
      const mockResponse = {
        token: 'mock-jwt-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };

      // Act
      service.login(payload).subscribe((authState) => {
        // Assert
        expect(authState.token).toBe('mock-jwt-token');
        expect(authState.email).toBe('test@example.com');
        expect(localStorage.getItem('thp.auth')).toBeTruthy();
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/auth/login`);
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);
    });

    it('should emit auth state on successful login', (done) => {
      // Arrange
      const payload = { email: 'admin@example.com', password: 'password' };
      const mockResponse = {
        token: 'admin-token',
        id: 2,
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN' as Role
      };

      // Act & Assert
      service.authState$.subscribe((state) => {
        if (state) {
          expect(state.role).toBe('ADMIN');
        }
      });

      service.login(payload).subscribe(() => {
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/auth/login`);
      req.flush(mockResponse);
    });

    it('should handle login errors', (done) => {
      // Arrange
      const payload = { email: 'test@example.com', password: 'wrongpassword' };

      // Act & Assert
      service.login(payload).subscribe({
        error: (error) => {
          expect(error.status).toBe(401);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/auth/login`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    });
  });

  describe('logout', () => {
    it('should clear auth state on logout', () => {
      // Arrange
      const mockState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };
      localStorage.setItem('thp.auth', JSON.stringify(mockState));

      // Act
      service.logout();

      // Assert
      expect(localStorage.getItem('thp.auth')).toBeNull();
    });

    it('should emit null auth state on logout', (done) => {
      // Arrange
      const mockState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };
      localStorage.setItem('thp.auth', JSON.stringify(mockState));

      // Act & Assert
      service.authState$.subscribe((state) => {
        if (state === null) {
          done();
        }
      });

      service.logout();
    });
  });

  describe('getToken', () => {
    it('should return token from auth state', () => {
      // Arrange
      const token = 'mock-jwt-token';
      const mockState = {
        token,
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };
      localStorage.setItem('thp.auth', JSON.stringify(mockState));
      service['authStateSubject'].next(mockState);

      // Act & Assert
      expect(service.getToken()).toBe(token);
    });

    it('should return null when no auth state', () => {
      // Act & Assert
      expect(service.getToken()).toBeNull();
    });
  });

  describe('getRole', () => {
    it('should return role from auth state', () => {
      // Arrange
      const mockState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'ADMIN' as Role
      };
      service['authStateSubject'].next(mockState);

      // Act & Assert
      expect(service.getRole()).toBe('ADMIN');
    });

    it('should return null when no auth state', () => {
      // Act & Assert
      expect(service.getRole()).toBeNull();
    });
  });

  describe('isLoggedIn', () => {
    it('should return true when token exists', () => {
      // Arrange
      const mockState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };
      service['authStateSubject'].next(mockState);

      // Act & Assert
      expect(service.isLoggedIn()).toBe(true);
    });

    it('should return false when no token', () => {
      // Act & Assert
      expect(service.isLoggedIn()).toBe(false);
    });

    it('should return false when logout is called', () => {
      // Arrange
      const mockState = {
        token: 'mock-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };
      service['authStateSubject'].next(mockState);

      // Act
      service.logout();

      // Assert
      expect(service.isLoggedIn()).toBe(false);
    });
  });

  describe('localStorage persistence', () => {
    it('should restore auth state from localStorage on creation', () => {
      // Arrange
      const mockState = {
        token: 'persisted-token',
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'BASIC' as Role
      };
      localStorage.setItem('thp.auth', JSON.stringify(mockState));

      // Act
      const newService = new AuthService(TestBed.inject(HttpClientTestingModule as any));

      // Assert (service initializer loads from localStorage)
      expect(newService.isLoggedIn()).toBe(true);
    });

    it('should handle corrupted localStorage data', () => {
      // Arrange
      localStorage.setItem('thp.auth', 'corrupted-json{]');

      // Act
      const newService = new AuthService(TestBed.inject(HttpClientTestingModule as any));

      // Assert
      expect(newService.isLoggedIn()).toBe(false);
      expect(localStorage.getItem('thp.auth')).toBeNull();
    });
  });
});
