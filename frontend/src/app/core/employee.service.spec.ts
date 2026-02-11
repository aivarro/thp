import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EmployeeService } from './employee.service';
import { API_BASE_URL } from './api-config';
import { Role } from './models';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EmployeeService]
    });

    service = TestBed.inject(EmployeeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getEmployees', () => {
    it('should fetch all employees', (done) => {
      // Arrange
      const mockEmployees = [
        { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', role: 'BASIC' as Role },
        { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@example.com', role: 'ADMIN' as Role }
      ];

      // Act
      service.getEmployees().subscribe((employees) => {
        // Assert
        expect(employees.length).toBe(2);
        expect(employees[0].firstName).toBe('John');
        expect(employees[1].firstName).toBe('Jane');
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees`);
      expect(req.request.method).toBe('GET');
      req.flush(mockEmployees);
    });

    it('should fetch employees with search query', (done) => {
      // Arrange
      const mockEmployees = [
        { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', role: 'BASIC' as Role }
      ];

      // Act
      service.getEmployees('john').subscribe((employees) => {
        // Assert
        expect(employees.length).toBe(1);
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees?query=john`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('query')).toBe('john');
      req.flush(mockEmployees);
    });

    it('should handle empty employee list', (done) => {
      // Act
      service.getEmployees().subscribe((employees) => {
        // Assert
        expect(employees.length).toBe(0);
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees`);
      req.flush([]);
    });
  });

  describe('getEmployee', () => {
    it('should fetch single employee by id', (done) => {
      // Arrange
      const mockEmployee = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        role: 'BASIC' as Role
      };

      // Act
      service.getEmployee(1).subscribe((employee) => {
        // Assert
        expect(employee.id).toBe(1);
        expect(employee.firstName).toBe('John');
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockEmployee);
    });

    it('should handle 404 error when employee not found', (done) => {
      // Act
      service.getEmployee(999).subscribe({
        error: (error) => {
          // Assert
          expect(error.status).toBe(404);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees/999`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('createEmployee', () => {
    it('should create new employee', (done) => {
      // Arrange
      const payload = {
        firstName: 'John',
        lastName: 'Doe',
        comment: 'Test comment',
        role: 'BASIC' as Role,
        password: 'password123'
      };
      const mockResponse = {
        id: 1,
        ...payload,
        email: 'john.doe@example.com'
      };

      // Act
      service.createEmployee(payload).subscribe((employee) => {
        // Assert
        expect(employee.id).toBe(1);
        expect(employee.email).toBe('john.doe@example.com');
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush(mockResponse);
    });

    it('should handle validation error on create', (done) => {
      // Arrange
      const payload = {
        firstName: '',
        lastName: 'Doe',
        comment: null,
        role: 'BASIC' as Role,
        password: 'password123'
      };

      // Act
      service.createEmployee(payload).subscribe({
        error: (error) => {
          // Assert
          expect(error.status).toBe(400);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees`);
      req.flush('Validation Error', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('updateEmployee', () => {
    it('should update existing employee', (done) => {
      // Arrange
      const payload = {
        firstName: 'Jane',
        lastName: 'Smith',
        comment: 'Updated comment',
        role: 'ADMIN' as Role
      };
      const mockResponse = {
        id: 1,
        email: 'jane.smith@example.com',
        ...payload
      };

      // Act
      service.updateEmployee(1, payload).subscribe((employee) => {
        // Assert
        expect(employee.firstName).toBe('Jane');
        expect(employee.role).toBe('ADMIN');
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(payload);
      req.flush(mockResponse);
    });

    it('should handle 404 when updating non-existent employee', (done) => {
      // Arrange
      const payload = {
        firstName: 'Jane',
        lastName: 'Smith',
        comment: null,
        role: 'ADMIN' as Role
      };

      // Act
      service.updateEmployee(999, payload).subscribe({
        error: (error) => {
          // Assert
          expect(error.status).toBe(404);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees/999`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('deleteEmployee', () => {
    it('should delete employee by id', (done) => {
      // Act
      service.deleteEmployee(1).subscribe(() => {
        // Assert
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle 404 when deleting non-existent employee', (done) => {
      // Act
      service.deleteEmployee(999).subscribe({
        error: (error) => {
          // Assert
          expect(error.status).toBe(404);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/employees/999`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getMe', () => {
    it('should fetch current user profile', (done) => {
      // Arrange
      const mockEmployee = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        role: 'BASIC' as Role
      };

      // Act
      service.getMe().subscribe((employee) => {
        // Assert
        expect(employee.email).toBe('john.doe@example.com');
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/me`);
      expect(req.request.method).toBe('GET');
      req.flush(mockEmployee);
    });

    it('should handle 401 when not authenticated', (done) => {
      // Act
      service.getMe().subscribe({
        error: (error) => {
          // Assert
          expect(error.status).toBe(401);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/me`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    });
  });

  describe('updateMyComment', () => {
    it('should update current user comment', (done) => {
      // Arrange
      const comment = 'Updated personal comment';
      const mockResponse = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        role: 'BASIC' as Role,
        comment
      };

      // Act
      service.updateMyComment(comment).subscribe((employee) => {
        // Assert
        expect(employee.comment).toBe('Updated personal comment');
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/me/comment`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ comment });
      req.flush(mockResponse);
    });

    it('should handle 401 when updating comment without auth', (done) => {
      // Act
      service.updateMyComment('comment').subscribe({
        error: (error) => {
          // Assert
          expect(error.status).toBe(401);
          done();
        }
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/api/me/comment`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    });
  });
});
