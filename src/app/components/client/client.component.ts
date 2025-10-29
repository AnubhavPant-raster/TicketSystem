import { Component, OnInit } from '@angular/core';
import { UserService } from 'src/app/services/user.service';
import { Organization } from '../model/organization.model';

declare var bootstrap: any;

@Component({
  selector: 'app-client',
  templateUrl: './client.component.html',
  styleUrls: ['./client.component.css']
})
export class ClientComponent implements OnInit {
  Math = Math;
  organizations: Organization[] = [];
  paginatedOrgs: Organization[] = [];
  newClient: Organization = { organization: '', longitude: undefined, latitude: undefined };

  currentPage: number = 1;
  pageSize: number = 5;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadOrganizations();
  }

  loadOrganizations(): void {
    this.userService.getOrganizations().subscribe({
      next: (data) => {
        this.organizations = data;
        this.updatePaginatedData();
      },
      error: (err) => {
        console.error('Failed to fetch organizations', err);
      }
    });
  }

  updatePaginatedData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedOrgs = this.organizations.slice(start, end);
  }

  changePage(delta: number): void {
    const newPage = this.currentPage + delta;
    const totalPages = Math.ceil(this.organizations.length / this.pageSize);

    if (newPage >= 1 && newPage <= totalPages) {
      this.currentPage = newPage;
      this.updatePaginatedData();
    }
  }

  submitAddClient(): void {
    const clientWithCoords: Organization = { ...this.newClient };
  
    this.userService.addOrganization(clientWithCoords).subscribe({
      next: () => {
        this.newClient = { organization: '', latitude: undefined, longitude: undefined };
        this.loadOrganizations();
  
        const modalElement = document.getElementById('addClientModal');
        const modal = bootstrap.Modal.getInstance(modalElement!);
        modal?.hide();
      },
      error: (err) => {
        console.error('Failed to add organization', err);
      }
    });
  }
  
  
}
