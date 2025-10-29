import { Component, OnInit, AfterViewInit } from '@angular/core';
import { TicketService } from '../../services/ticket.service';
import { Ticket } from '../model/ticket.model';
import { Router } from '@angular/router';
declare var bootstrap: any;

@Component({
  selector: 'app-view-tickets',
  templateUrl: './view-ticket.component.html',
  styleUrls: ['./view-ticket.component.css']
})
export class ViewTicketsComponent implements OnInit {

  tickets: Ticket[] = [];
  filteredTickets: Ticket[] = [];
  selectedFilter: string = 'ALL';
  errorMessage='';
  currentPage:number=1;
  pageSize:number=10;
  paginatedTickets:Ticket[]=[];
  // hasMore:boolean=false;
  
  constructor(private ticketService: TicketService, private router: Router) { }

  ngOnInit(): void {
    this.loadUserTickets();
  }

  ngAfterViewInit() {
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.forEach(function (tooltipEl) {
      new bootstrap.Tooltip(tooltipEl);
    });
  }

  get totalPages(): number {
    return Math.ceil(this.filteredTickets.length / this.pageSize) || 1;
  }
  

  loadUserTickets(): void {
    this.ticketService.getAllTickets().subscribe({
      next: (response) => {
        console.log("Raw API Response:", response);

        this.tickets = response.map(ticket => ({
          ...ticket,
          createdAt: this.safeParseDate(ticket.createdAt),
          submittedAt: this.safeParseDate(ticket.submittedAt)
        }));

        console.log("Processed Tickets:", this.tickets);
        this.applyFilter();
        this.updatePagination();
      },
      error: (error) => {
        console.error("Failed to load tickets:", error);
        if (error.status === 403 || error.status === 401) {
          alert("Unauthorized. Please log in with appropriate role.");
        }
      }
    });
  }


  safeParseDate(dateValue: any): Date | null {
    if (!dateValue) return null;

    if (dateValue instanceof Date) return dateValue;

    if (typeof dateValue === 'string') {
      const parsedDate = new Date(dateValue);
      return isNaN(parsedDate.getTime()) ? null : parsedDate;
    }

    return null;
  }


  applyFilter(): void {
    if (this.selectedFilter === 'ALL') {
      this.filteredTickets = [...this.tickets];
    } else {
      this.filteredTickets = this.tickets.filter(ticket => ticket.status === this.selectedFilter);
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedTickets = this.filteredTickets.slice(start, end);
  }
  
  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }
  
  goToNextPage(): void {
    const maxPage = Math.ceil(this.filteredTickets.length / this.pageSize);
    if (this.currentPage < maxPage) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  viewRemarks(ticket: Ticket): void {
    if (ticket.id) {
      this.router.navigate(['/service-dashboard/view-remarks', ticket.id]);
    } else {
      console.error('Ticket ID is missing:', ticket);
    }
  }

  fetchPendingTickets() {
    this.ticketService.getPendingTickets().subscribe({
      next: (data) => {
        this.tickets = data;
      },
      error: (error) => {
        console.error('Error fetching pending tickets', error);
      }
    });
  }

  editTicket(ticket: any): void {
    if (ticket.id) {
      this.router.navigate(['/service-dashboard/view-remarks', ticket.id]);
    }
    console.log('Edit ticket clicked:', ticket);
  }

  closeTicket(ticketId: number): void {
    const confirmed = window.confirm('Do you want to close this ticket?');
    if (!confirmed) return;
  
    this.ticketService.closeTicket(ticketId).subscribe({
      next: () => {
        const ticket = this.tickets.find(t => t.id === ticketId);
        if (ticket) {
          ticket.status = 'CLOSED';
        }
        this.loadUserTickets();
        // this.errorMessage = '';  
        alert('Ticket closed successfully');
      },
      error: (err) => {
        console.error('Error closing ticket', err);
        this.errorMessage = 'Failed to close ticket';
        setTimeout(() => {
          this.errorMessage = '';
        }, 2000);
      }
    });
  }
  


  onFilterChange(): void {
    this.applyFilter();
  }
}

