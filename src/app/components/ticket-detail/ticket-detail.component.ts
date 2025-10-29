import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TicketService } from 'src/app/services/ticket.service';
import { Ticket } from '../model/ticket.model';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.css']
})
export class TicketDetailComponent implements OnInit {
  // @Input() ticketId!: number;
  // @Output() backToList = new EventEmitter<void>();
  @Output() ticketCompleted = new EventEmitter<number>();

  ticket: Ticket | null = null;
  engineerRemarks: string = '';
  errorMessage: string = '';

  constructor(private ticketService: TicketService,private route:ActivatedRoute,private router:Router) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(paramMap => {
      const idParam = paramMap.get('id');
      if (idParam) {
        const id = +idParam;
        this.fetchTicketDetails(id);
      } else {
        this.errorMessage = 'Invalid ticket ID.';
      }
    });
  }

  fetchTicketDetails(id: number): void {
    console.log('Fetching ticket for ID:', id);
    this.ticketService.getTicketById(id).subscribe({
      next: (data) => {
        console.log('Ticket data:', data);
        this.ticket = {
          ...data,
          createdAt: this.safeParseDate(data.createdAt),
          submittedAt: this.safeParseDate(data.submittedAt)
        };
      },
      error: (err) => {
        console.error('Error fetching ticket:', err);
        this.errorMessage = 'Failed to load ticket details';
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



  markAsCompleted(): void {
    if (!this.ticket || !this.ticket.id) return;

    this.ticketService.markAsCompleted(this.ticket.id, this.engineerRemarks).subscribe({
      next: () => {
        this.ticket!.status = 'COMPLETED';
        // this.ticket!.submittedAt = new Date();
        this.ticketCompleted.emit(this.ticket!.id);
      },
      error: (err) => {
        console.error('Error marking ticket as completed:', err);
        this.errorMessage = err.error?.message || 'Something went wrong.';
      }
    });
  }

  cancelTicketUpdate(): void {
    // this.backToList.emit();
    this.router.navigate(['/engineer-dashboard/pending-tickets']);
  }
}
