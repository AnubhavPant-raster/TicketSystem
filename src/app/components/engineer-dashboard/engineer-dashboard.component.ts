import { Component, OnInit } from '@angular/core';
import { Ticket } from '../model/ticket.model';
import { TicketService } from '../../services/ticket.service';
import { ThemeService } from 'src/app/services/theme.service';

@Component({
  selector: 'app-engineer-dashboard',
  templateUrl: './engineer-dashboard.component.html',
  styleUrls: ['./engineer-dashboard.component.css']
})
export class EngineerDashboardComponent implements OnInit {

  viewingTicketDetail: boolean = false;
  selectedTicketId: number | null = null;
  pendingTickets: Ticket[] = [];
  loading: boolean = true;
  isDarkMode: boolean = false;

  constructor(
    private ticketService: TicketService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.isDarkMode = this.themeService.isDarkMode();
    this.fetchPendingTickets();
  }

  onTicketSelected(ticketId: number): void {
    this.selectedTicketId = ticketId;
    this.viewingTicketDetail = true;
  }

  onBackToList(): void {
    this.viewingTicketDetail = false;
  }

  fetchPendingTickets(): void {
    this.loading = true;
  
    this.ticketService.getPendingTickets().subscribe({
      next: (tickets: Ticket[]) => {
        console.log("Fetched pending tickets:", tickets); 
  
        this.pendingTickets = tickets.map(ticket => ({
          ...ticket,
          createdAt: ticket.createdAt ? this.parseCustomDate(ticket.createdAt as unknown as string) : null
        }));
  
        this.loading = false;
      },
      error: (error) => {
        console.error("Error fetching pending tickets:", error);
        this.loading = false;
      }
    });
  }

  removeFromPending(ticketId: number): void {
    this.pendingTickets = this.pendingTickets.filter(ticket => ticket.id !== ticketId);
    // this.viewingTicketDetail = false;
    // this.selectedTicketId = null;
  }
  
  
  private parseCustomDate(dateInput: any): Date {
    if (!dateInput) return null as any;
  
    if (dateInput instanceof Date) {
      return dateInput;
    }
  
    const parsedDate = new Date(dateInput);
    if (!isNaN(parsedDate.getTime())) {
      return parsedDate;
    }
  
    try {
      const [day, month, yearTime] = dateInput.split('/');
      const [year, time] = yearTime.split(' ');
      const [hours, minutes, seconds] = time.split(':');
  
      return new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hours),
        Number(minutes),
        Number(seconds)
      );
    } catch (e) {
      console.error('Invalid date format:', dateInput);
      return new Date(); 
    }
  }
  
}