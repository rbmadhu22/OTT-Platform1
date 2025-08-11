import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  error = '';
  isValid = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    console.log('LoginComponent initialized');
  }

  validateInputs() {
    const emailRegex = /^[^\s@]+@(gmail\.com|yahoo\.com|outlook\.com)$/;
    this.isValid = !!this.email && !!this.password && emailRegex.test(this.email);
    console.log('Validation:', { email: this.email, password: this.password, isValid: this.isValid });
  }

  login() {
    console.log('Login button clicked');
    this.error = '';

    if (!this.isValid) {
      this.error = 'Please enter a valid email (gmail.com, yahoo.com, or outlook.com) and password';
      console.log('Invalid inputs:', { email: this.email, password: this.password });
      return;
    }

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        console.log('Login response:', response);
      },
      error: (err) => {
        console.error('Login error:', err);
        this.error = err.error?.message || 'Login failed. Please check your email and password.';
      },
    });
  }
}