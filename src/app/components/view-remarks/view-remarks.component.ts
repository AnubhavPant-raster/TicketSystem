import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TicketService } from 'src/app/services/ticket.service';
import { Ticket } from '../model/ticket.model';

@Component({
  selector: 'app-view-remarks',
  templateUrl: './view-remarks.component.html',
  styleUrls: ['./view-remarks.component.css']
})
export class ViewRemarksComponent implements OnInit {
  ticket!: Ticket;
  errorMessage: string = '';
  isEditing: boolean = false;
  editedTitle: string = '';
  editedDescription: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService
  ) {}

  ngOnInit(): void {
    const ticketId = Number(this.route.snapshot.paramMap.get('id'));
    if (ticketId) {
      this.loadTicketDetails(ticketId);
    } else {
      console.error('Invalid ticket ID in route');
      this.errorMessage = 'Invalid ticket ID';
    }
  }

  loadTicketDetails(ticketId: number): void {
    this.ticketService.getTicketDetails(ticketId).subscribe({
      next: (data: Ticket) => {
        this.ticket = {
          ...data,
          createdAt: this.safeParseDate(data.createdAt),
          submittedAt: this.safeParseDate(data.submittedAt)
        };
      },
      error: (err) => {
        this.errorMessage = 'Failed to load ticket details';
        console.error('Error fetching ticket details:', err);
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

  enableEditing(): void {
    this.isEditing = true;
    this.editedTitle = this.ticket.title;
    this.editedDescription = this.ticket.description;
  }

  cancelEdits(): void {
    this.isEditing = false;
  }

  saveEdits(): void {
    if (!this.editedTitle.trim() || !this.editedDescription.trim()) {
      alert("Title and Description cannot be empty.");
      return;
    }

    const updatedTicket = {
      title: this.editedTitle,
      description: this.editedDescription,
      status: 'PENDING'
    };

    this.ticketService.updateTicket(this.ticket.id, updatedTicket).subscribe({
      next: (updated) => {
        this.ticket = {
          ...updated,
          createdAt: this.safeParseDate(updated.createdAt),
          submittedAt: this.safeParseDate(updated.submittedAt)
        };
        this.isEditing = false;
      },
      error: (err) => {
        console.error("Error updating ticket:", err);
        alert("Failed to update ticket. Please try again.");
      }
    });
  }
}
