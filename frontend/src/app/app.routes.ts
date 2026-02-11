import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { AdminComponent } from './pages/admin/admin.component';
import { BasicComponent } from './pages/basic/basic.component';
import { ForbiddenComponent } from './pages/forbidden/forbidden.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ShellComponent } from './layout/shell.component';
import { authGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';
import { HomeRedirectComponent } from './pages/home-redirect/home-redirect.component';

export const routes: Routes = [
	{
		path: 'login',
		component: LoginComponent
	},
	{
		path: '',
		component: ShellComponent,
		canActivate: [authGuard],
		children: [
			{
				path: '',
				component: HomeRedirectComponent
			},
			{
				path: 'admin',
				component: AdminComponent,
				canActivate: [roleGuard],
				data: { roles: ['ADMIN'] }
			},
			{
				path: 'me',
				component: BasicComponent,
				canActivate: [roleGuard],
				data: { roles: ['ADMIN', 'BASIC'] }
			},
			{
				path: 'forbidden',
				component: ForbiddenComponent
			}
		]
	},
	{
		path: '**',
		component: NotFoundComponent
	}
];
