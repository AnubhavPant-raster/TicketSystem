import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  isLoggedIn = false;
  userRole = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateSidebarState();

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.updateSidebarState();
      }
    });
  }

  updateSidebarState(): void {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    this.isLoggedIn = !!token;
    this.userRole = role ?? '';
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  logout(): void {
    localStorage.clear();
    this.updateSidebarState();
    this.router.navigate(['/login']);
  }
}
