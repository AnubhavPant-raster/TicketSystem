import { Component, OnInit, Renderer2 } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-engineer-register',
  templateUrl: './engineer-register.component.html',
  styleUrls: ['./engineer-register.component.css']
})
export class EngineerRegisterComponent implements OnInit {
  engineerForm!: FormGroup;
  submitted = false;
  successMessage:string='';

  constructor(private fb: FormBuilder, private userService: UserService,private renderer: Renderer2) {}

  ngOnInit(): void {
    this.engineerForm = this.fb.group(
      {
        username: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        organization: ['', Validators.required],
        role: new FormControl({ value: 'ENGINEER', disabled: true }, Validators.required)
      },
      { validators: this.passwordMatchValidator }
    );
  
    this.engineerForm.get('password')?.valueChanges.subscribe(() => {
      this.engineerForm.get('confirmPassword')?.updateValueAndValidity();
    });
    this.engineerForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      this.engineerForm.get('confirmPassword')?.updateValueAndValidity();
    });
  
    this.renderer.setStyle(document.body, 'background', 'linear-gradient(to right, #e3f2fd, #bbdefb)');
  }
  

  passwordMatchValidator(group: AbstractControl): { [key: string]: any } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  
  registerEngineer() {
    this.submitted = true;
    if (this.engineerForm.invalid || this.engineerForm.hasError('mismatch')) {
      this.engineerForm.markAllAsTouched();
      return;
    }
  
    const { confirmPassword, ...formData } = this.engineerForm.getRawValue();
    formData.role = 'ENGINEER';
  
    this.userService.registerUser(formData).subscribe({
      next: (response) => {
        this.successMessage = "Engineer registered successfully!";
        this.engineerForm.reset();
        this.submitted = false;
        console.log('Engineer registered:', response);
      },
      error: (error) => {
        console.error('Registration failed:', error);
      }
    });
  }
         
}