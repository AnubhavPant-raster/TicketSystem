import { Component } from '@angular/core';
import {Router} from '@angular/router';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css']
})
export class UserDashboardComponent {
  activeComponent: string = ''; 

  constructor(private router: Router) {}

  loadComponent(component: string) {
    this.activeComponent = component;
  }

  logout() {
    localStorage.removeItem('token');
    this.activeComponent = '';
    this.router.navigate(['/login']);
  }
  
}