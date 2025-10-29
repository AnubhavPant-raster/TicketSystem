import { Component, OnInit, OnDestroy, Renderer2, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { Router } from '@angular/router';
import { Organization } from '../model/organization.model';

@Component({
  selector: 'app-user-register',
  templateUrl: './user-register.component.html',
  styleUrls: ['./user-register.component.css']
})
export class UserRegisterComponent implements OnInit, OnDestroy {
  userForm!: FormGroup;
  submitted = false;
  successMessage: string = '';
  roles: string[] = [];
  organizations: Organization[] = [];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private renderer: Renderer2,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchRoles();
    this.fetchOrganizations();
    this.userForm = this.fb.group(
      {
        username: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        organization: ['', Validators.required],
        role: ['', Validators.required]
      },
      { validators: this.passwordMatchValidator }
    );

    this.userForm.get('password')?.valueChanges.subscribe(() => {
      this.userForm.get('confirmPassword')?.updateValueAndValidity();
    });
    this.userForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      this.userForm.get('confirmPassword')?.updateValueAndValidity();
    });

    this.renderer.setStyle(document.body, 'background', 'linear-gradient(to right, #e3f2fd, #bbdefb)');
  }

  fetchRoles(): void {
    this.userService.getAvailableRoles().subscribe({
      next: (roles: string[]) => (this.roles = roles),
      error: (err) => console.error('Failed to load roles:', err)
    });
  }

  fetchOrganizations(): void {
    this.userService.getOrganizations().subscribe({
      next: (orgs) => {
        this.organizations = orgs;
        console.log('Organizations loaded:', orgs);
      },
      error: (err) => console.error('Failed to load organizations:', err)
    });
  }

  passwordMatchValidator(formGroup: FormGroup): { [key: string]: boolean } | null {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  registerUser() {
    this.submitted = true;

    if (this.userForm.invalid || this.userForm.hasError('mismatch')) {
      this.userForm.markAllAsTouched();
      return;
    }

    const { confirmPassword, ...formData } = this.userForm.getRawValue();

    this.userService.registerUser(formData).subscribe({
      next: (response) => {
        this.successMessage = 'User registered successfully';
        this.userService.notifyUserAdded(); 

        
        console.log('notifyUserAdded called in register');


        setTimeout(() => {
          this.successMessage = '';

          this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
            this.router.navigate(['/service-dashboard/engineer']);
          });
        }, 1000); 

        this.userForm.reset();
        this.submitted = false;
        console.log('User registered:', response);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        alert(error.error?.message || 'Registration failed');
      }
    });
  }

  ngOnDestroy(): void {
    this.renderer.removeStyle(document.body, 'background');
  }
}
