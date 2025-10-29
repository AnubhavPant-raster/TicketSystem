import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { TicketService } from '../../services/ticket.service';
import { Ticket } from '../model/ticket.model';
import { Router } from '@angular/router';

declare var bootstrap: any;

@Component({
  selector: 'app-pending-tickets',
  templateUrl: './pending-ticket.component.html',
  styleUrls: ['./pending-ticket.component.css']
})
export class PendingTicketComponent implements OnInit, AfterViewInit {

  @Input() pendingTickets: Ticket[] = [];
  @Input() loading: boolean = false;

  selectedFilter: string = 'PENDING';
  currentPage: number = 1;
  pageSize: number = 10;

  oldTicketCount: number = 0;
  paginatedTickets: Ticket[] = [];

  Math = Math;

  constructor(
    private ticketService: TicketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchTickets();
    this.startOldTicketChecker();
  }

  ngAfterViewInit(): void {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.forEach((tooltipEl: any) => {
      new bootstrap.Tooltip(tooltipEl);
    });
  }

  fetchTickets(): void {
    this.loading = true;
    const normalizedFilter = this.selectedFilter.trim().toUpperCase();

    const ticketObservable = normalizedFilter === 'PENDING'
      ? this.ticketService.getPendingTickets()
      : this.ticketService.getMyTickets(normalizedFilter);

    ticketObservable.subscribe({
      next: (tickets) => this.handleTicketResponse(tickets),
      error: (err) => this.handleError(err)
    });
  }

  handleTicketResponse(tickets: Ticket[]): void {
    this.pendingTickets = tickets.map(ticket => ({
      ...ticket,
      createdAt: this.safeParseDate(ticket.createdAt),
      submittedAt: this.safeParseDate(ticket.submittedAt)
    }));
    this.updatePaginatedData();
    this.loading = false;
  }

  startOldTicketChecker(): void {
    setInterval(() => {
      this.ticketService.getOldPendingTickets().subscribe({
        next: (oldTickets) => {
          if (oldTickets.length > 0 && oldTickets.length !== this.oldTicketCount) {
            this.oldTicketCount = oldTickets.length;
            alert(`⚠️ ${oldTickets.length} pending ticket(s) are older than 30 minutes!`);
          }
        },
        error: (err) => console.error('Failed to check old pending tickets', err)
      });
    },1800000); 
  }

  updatePaginatedData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedTickets = this.pendingTickets.slice(start, end);
  }

  changePage(delta: number): void {
    const totalPages = Math.ceil(this.pendingTickets.length / this.pageSize);
    const newPage = this.currentPage + delta;
    if (newPage >= 1 && newPage <= totalPages) {
      this.currentPage = newPage;
      this.updatePaginatedData();
    }
  }

  handleError(error: any): void {
    console.error('Error loading tickets:', error);
    this.pendingTickets = [];
    this.loading = false;
  }

  dismissOldTicketAlert(): void {
    this.oldTicketCount = 0;
  }
  
  onFilterChange(): void {
    this.currentPage = 1;
    this.fetchTickets();
  }

  safeParseDate(dateValue: any): Date | null {
    if (!dateValue) return null;
    const parsed = new Date(dateValue);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  viewRemarks(ticket: Ticket): void {
    if (ticket.id) {
      this.router.navigate(['/engineer-dashboard/ticket-detail', ticket.id]);
    } else {
      console.error('Ticket ID is missing:', ticket);
    }
  }
}
