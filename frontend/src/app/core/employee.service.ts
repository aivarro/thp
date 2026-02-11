import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { Employee, Role } from './models';

export interface EmployeeCreatePayload {
  firstName: string;
  lastName: string;
  comment: string | null;
  role: Role;
  password: string;
}

export interface EmployeeUpdatePayload {
  firstName: string;
  lastName: string;
  comment: string | null;
  role: Role;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  constructor(private readonly http: HttpClient) {}

  getEmployees(query?: string): Observable<Employee[]> {
    let params = new HttpParams();
    if (query) {
      params = params.set('query', query);
    }
    return this.http.get<Employee[]>(`${API_BASE_URL}/api/employees`, { params });
  }

  getEmployee(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${API_BASE_URL}/api/employees/${id}`);
  }

  createEmployee(payload: EmployeeCreatePayload): Observable<Employee> {
    return this.http.post<Employee>(`${API_BASE_URL}/api/employees`, payload);
  }

  updateEmployee(id: number, payload: EmployeeUpdatePayload): Observable<Employee> {
    return this.http.put<Employee>(`${API_BASE_URL}/api/employees/${id}`, payload);
  }

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/api/employees/${id}`);
  }

  getMe(): Observable<Employee> {
    return this.http.get<Employee>(`${API_BASE_URL}/api/me`);
  }

  updateMyComment(comment: string): Observable<Employee> {
    return this.http.patch<Employee>(`${API_BASE_URL}/api/me/comment`, { comment });
  }
}
