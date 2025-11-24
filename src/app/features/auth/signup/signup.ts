import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.scss']
})
export class SignupComponent {
  signupForm: FormGroup;
  authError = '';
  isSubmitted = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder, 
    private userService: UserService, 
    private router: Router
  ) {
    this.signupForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSignup(): void {
    this.authError = '';
    this.isSubmitted = true;
    
    if (this.signupForm.invalid) {
      this.markFormGroupTouched(this.signupForm);
      return;
    }
    
    this.isLoading = true;
    const formData = this.signupForm.value;
    
    const registerDto = {
      username: formData.username,
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: 'User'  // Default role
    };

    this.userService.register(registerDto).subscribe({
      next: () => {
        this.isLoading = false;
        alert('Account created successfully! Please sign in.');
        this.router.navigate(['/auth/signin']);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Registration error:', err);
        this.authError = err.error?.message || err.error || 'Registration failed';
      }
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      control?.markAsDirty();
    });
  }

  get f() {
    return this.signupForm.controls;
  }
}