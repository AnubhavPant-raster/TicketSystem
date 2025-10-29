import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-top-navbar',
  templateUrl: './top-navbar.component.html',
  styleUrls: ['./top-navbar.component.css']
})
export class TopNavbarComponent implements OnInit {

  isLoggedIn = false;
  userRole = '';
  showNavbar=false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateNavbarState();

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.updateNavbarState();
        this.showNavbar = (event.url === '/' || event.url === '/home');
      }
    });
  }

  updateNavbarState(): void {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    this.isLoggedIn = !!token; 
    this.userRole = role ?? ''; 
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  navigateToHome(): void {
    localStorage.removeItem('role'); 
    localStorage.removeItem('token'); 
    this.router.navigate(['/home']).then(() => {
      window.location.reload(); 
    });
  }

  isLoginPage(): boolean {
    return this.router.url === '/login';
  }

  isCreateTicketPage(): boolean {
    return this.router.url.includes('/create-ticket');
  }
  
  
  logout(): void {
    localStorage.clear();
    this.updateNavbarState();
    this.router.navigate(['/']);
  }
}
