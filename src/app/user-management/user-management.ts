import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

// Interfaces
interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string | Date;
  lastLogin?: string | Date;
}

interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  role: string;
  firstName: string;
  lastName: string;
}

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  isActive: boolean;
  lastLogin?: Date;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.scss'],
})
export class UserManagementComponent implements OnInit {
  private apiUrl = 'https://localhost:7090/api/Users';

  searchTerm = '';
  users: ManagedUser[] = [];
  isLoading = true;
  errorMessage = '';

  // For create/edit modal
  isModalOpen = false;
  isEditMode = false;
  selectedUserId = '';
  
  newUser: CreateUserDto = {
    username: '',
    email: '',
    password: '',
    role: 'User',
    firstName: '',
    lastName: ''
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.http.get<User[]>(this.apiUrl).subscribe({
      next: (users: User[]) => {
        this.users = users.map((user: User) => this.mapToManagedUser(user));
        this.isLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading users:', err);
        this.errorMessage = 'Failed to load users. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private mapToManagedUser(user: User): ManagedUser {
    const fullName = `${user.firstName} ${user.lastName}`.trim() || user.username;
    return {
      id: user.id,
      name: fullName,
      email: user.email,
      role: user.role,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`,
      isActive: user.isActive,
      lastLogin: user.lastLogin ? new Date(user.lastLogin) : undefined
    };
  }

  get filteredUsers(): ManagedUser[] {
    const query = this.searchTerm.trim().toLowerCase();
    if (!query) {
      return this.users;
    }
    return this.users.filter((user: ManagedUser) => {
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
      );
    });
  }

  // Open modal for creating new user
  openCreateModal(): void {
    this.isModalOpen = true;
    this.isEditMode = false;
    this.resetForm();
  }

  // Open modal for editing user
  openEditModal(user: ManagedUser): void {
    this.isModalOpen = true;
    this.isEditMode = true;
    this.selectedUserId = user.id;
    
    // Load user details
    this.http.get<User>(`${this.apiUrl}/${user.id}`).subscribe({
      next: (userData: User) => {
        this.newUser = {
          username: userData.username,
          email: userData.email,
          password: '', // Don't populate password
          role: userData.role,
          firstName: userData.firstName,
          lastName: userData.lastName
        };
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading user details:', err);
        this.errorMessage = 'Failed to load user details.';
      }
    });
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.resetForm();
  }

  resetForm(): void {
    this.newUser = {
      username: '',
      email: '',
      password: '',
      role: 'User',
      firstName: '',
      lastName: ''
    };
    this.selectedUserId = '';
  }

  saveUser(): void {
    if (this.isEditMode) {
      // Update existing user
      const updatedUser: User = {
        id: this.selectedUserId,
        username: this.newUser.username,
        email: this.newUser.email,
        role: this.newUser.role,
        firstName: this.newUser.firstName,
        lastName: this.newUser.lastName,
        isActive: true,
        createdAt: new Date() // Will be preserved by backend
      };

      this.http.put<void>(`${this.apiUrl}/${this.selectedUserId}`, updatedUser).subscribe({
        next: () => {
          this.loadUsers();
          this.closeModal();
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error updating user:', err);
          this.errorMessage = this.getErrorMessage(err);
        }
      });
    } else {
      // Create new user
      console.log('Creating user:', this.newUser); // Debug log
      this.http.post<User>(this.apiUrl, this.newUser).subscribe({
        next: (response) => {
          console.log('User created successfully:', response); // Debug log
          this.loadUsers();
          this.closeModal();
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error creating user:', err);
          this.errorMessage = this.getErrorMessage(err);
        }
      });
    }
  }

  private getErrorMessage(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'Cannot connect to server. Make sure the backend is running on http://localhost:5090';
    }
    if (err.status === 400 && err.error?.message) {
      return err.error.message;
    }
    if (err.status === 404) {
      return 'API endpoint not found. Check if UsersController is properly set up.';
    }
    if (err.status === 500) {
      return 'Server error. Check backend logs for details.';
    }
    return err.error?.message || err.message || 'An unknown error occurred';
  }

  deleteUser(userId: string): void {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.http.delete<void>(`${this.apiUrl}/${userId}`).subscribe({
      next: () => {
        this.loadUsers();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error deleting user:', err);
        this.errorMessage = 'Failed to delete user.';
      }
    });
  }

  toggleUserStatus(user: ManagedUser): void {
    this.http.get<User>(`${this.apiUrl}/${user.id}`).subscribe({
      next: (userData: User) => {
        const updatedUser: User = {
          ...userData,
          isActive: !userData.isActive
        };

        this.http.put<void>(`${this.apiUrl}/${user.id}`, updatedUser).subscribe({
          next: () => {
            this.loadUsers();
          },
          error: (err: HttpErrorResponse) => {
            console.error('Error updating user status:', err);
            this.errorMessage = 'Failed to update user status.';
          }
        });
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading user:', err);
        this.errorMessage = 'Failed to load user data.';
      }
    });
  }
}