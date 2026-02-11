import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-home-redirect',
  standalone: true,
  template: ''
})
export class HomeRedirectComponent implements OnInit {
  constructor(private readonly authService: AuthService, private readonly router: Router) {}

  ngOnInit(): void {
    const role = this.authService.getRole();
    if (!role) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.router.navigateByUrl(role === 'ADMIN' ? '/admin' : '/me');
  }
}
