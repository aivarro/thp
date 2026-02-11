export type Role = 'ADMIN' | 'BASIC';

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  comment: string | null;
  email: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  employeeId: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export type AuthState = LoginResponse;
