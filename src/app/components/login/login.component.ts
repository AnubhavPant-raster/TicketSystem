import { Component, OnInit,Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user.service';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  submitted = false;
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private authService: UserService, private router: Router,private renderer:Renderer2) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.renderer.setStyle(document.body, 'background', 'linear-gradient(to right, #e3f2fd, #bbdefb)');
  }

  ngOnDestroy(): void {
    this.renderer.removeStyle(document.body, 'background'); 
  }
  
  login() {
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;
    }
  
    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        localStorage.setItem('token', response.token); 
        localStorage.setItem('role', response.role); 
        localStorage.setItem('username', response.username);
        this.navigateToDashboard(response.role);
      },
      error: (error) => {
        console.error('Login failed:', error);
        this.errorMessage = 'Invalid username or password';

        setTimeout(() => {
          this.errorMessage = '';
        }, 2000);
      }
    });
  }

  goToHomePage(){
    this.router.navigate(['/']);
  }
  

  navigateToDashboard(role: string) {
    if (role === 'SERVICE') {
      this.router.navigate(['/service-dashboard/view-ticket']);
    } else if (role === 'ENGINEER') {
      this.router.navigate(['/engineer-dashboard/pending-tickets']);
    }
  }
}