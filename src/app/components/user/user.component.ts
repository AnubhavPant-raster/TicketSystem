import { Component, OnInit, OnDestroy } from '@angular/core';
import { User } from '../model/user.model';
import { UserService } from 'src/app/services/user.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

declare var bootstrap: any;

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit, OnDestroy {
  users: User[] = [];
  allUsers: User[] = [];
  selectedUser: User | null = null;
  searchText: string = '';
  page: number = 0;
  pageSize: number = 10;
  loading: boolean = false;
  hasMore: boolean = true;
  currentRoleFilter: string = 'ALL';
  newPassword: string = '';
  confirmPassword: string = '';

  private modalInstance: any;
  private userAddedSub!: Subscription;

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.fetchEngineers();

    this.userAddedSub = this.userService.userAdded$.subscribe(added => {
      console.log('userAdded$ subscription triggered:', added);
      if (added) {
        setTimeout(() => this.fetchEngineers(), 500);
        this.userService.resetUserAdded();
      }
    });
  }

  ngOnDestroy(): void {
    this.userAddedSub?.unsubscribe();
  }

  onRoleFilterChange(role: string): void {
    this.currentRoleFilter = role;
  
    if (role === 'ENGINEER') {
      this.fetchEngineers();
    }
  }

  fetchEngineers(): void {
    this.loading = true;
    this.userService.getAllEngineers().subscribe({
      next: (data: User[]) => {
        console.log('fetchEngineers got:', data);
        this.allUsers = data;
        this.updateDisplayedUsers();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch engineers:', err);
        this.loading = false;
      }
    });
  }
  

  

  // fetchUsers(): void {
  //   this.loading = true;
  //   this.userService.getAllUsers().subscribe({
  //     next: (data: any) => {
  //       console.log('fetchUsers got:', data);
  //       this.allUsers = data;
  //       this.updateDisplayedUsers();
  //       this.loading = false;
  //     },
  //     error: (err: any) => {
  //       console.error('Failed to fetch users:', err);
  //       this.loading = false;
  //     }
  //   });
  // }

  updateDisplayedUsers(): void {
    const filtered = this.searchText
      ? this.allUsers.filter(u =>
          u.username.toLowerCase().includes(this.searchText.toLowerCase())
        )
      : this.allUsers;

    const start = this.page * this.pageSize;
    const end = start + this.pageSize;

    this.users = filtered.slice(start, end);
    this.hasMore = end < filtered.length;
  }

  // onUserCreated() {
  //   this.fetchUsers();
  // }

  onSearch(): void {
    this.page = 0;
    this.updateDisplayedUsers();
  }

  prevPage(): void {
    if (this.page > 0) {
      this.page--;
      this.updateDisplayedUsers();
    }
  }

  nextPage(): void {
    if (this.hasMore) {
      this.page++;
      this.updateDisplayedUsers();
    }
  }

  toggleActive(user: any): void {
    this.userService.toggleUserActive(user.id).subscribe({
      next: (res) => {
        user.active = res.active;
        console.log(`User ${user.username} is now ${res.active ? 'active' : 'inactive'}`);
      },
      error: (err) => {
        console.error('Failed to toggle active status:', err);
      }
    });
  }

  openResetModal(user: User): void {
    this.selectedUser = user;
    this.newPassword = '';
    this.confirmPassword = '';

    const modalElement = document.getElementById('resetPasswordModal');
    if (modalElement) {
      this.modalInstance = new bootstrap.Modal(modalElement, { backdrop: 'static' });
      this.modalInstance.show();
    }
  }

  confirmReset(): void {
    if (!this.newPassword || !this.confirmPassword) {
      alert('Please fill in both fields.');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    if (!this.selectedUser) return;

    this.userService.resetPassword(this.selectedUser.id, this.newPassword).subscribe({
      next: () => {
        alert('Password reset successful!');
        this.modalInstance?.hide();
      },
      error: () => {
        alert('Error resetting password');
      }
    });
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  cancelReset(): void {
    this.newPassword = '';
    this.confirmPassword = '';
    this.selectedUser = null;
    this.modalInstance?.hide();
  }

  submitReset(): void {
    if (!this.newPassword || !this.confirmPassword) {
      alert('Please fill in both fields.');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    this.confirmReset();
  }
}
