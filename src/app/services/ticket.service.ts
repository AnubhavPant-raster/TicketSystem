import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Ticket } from '../components/model/ticket.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private baseUrl = environment.baseUrl;
  private apiUrl = `${this.baseUrl}api/tickets`;

  constructor(private http: HttpClient) { }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No token found in localStorage');
      return new HttpHeaders();
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  createTicket(ticketData: any): Observable<any> {
    console.log('Creating ticket:', ticketData);
    return this.http.post(`${this.apiUrl}/create`, ticketData, { headers: this.getAuthHeaders() }).pipe(
      tap(response => console.log('Ticket Created:', response)),
      catchError(error => {
        console.error('Error creating ticket:', error);
        return throwError(error);
      })
    );
  }

  getAllTickets(): Observable<Ticket[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<Ticket[]>(this.apiUrl, { headers });
  }

  getTicketById(ticketId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${ticketId}`, { headers: this.getAuthHeaders() }).pipe(
      tap(response => console.log(`Ticket ${ticketId} Details:`, response)),
      catchError(error => {
        console.error(`Error fetching ticket ${ticketId}:`, error);
        return throwError(error);
      })
    );
  }

  getTicketDetails(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(
      `${this.apiUrl}/details/${id}`,
      { headers: this.getAuthHeaders() }
    );
  }




  getUserTickets(): Observable<Ticket[]> {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No token found in localStorage');
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<Ticket[]>(`${this.apiUrl}/user-tickets`, { headers }).pipe(
      tap((tickets) => console.log('Fetched Tickets:', tickets)),
      catchError((error) => {
        console.error('Error fetching tickets:', error);
        return throwError(() => error);
      })
    );
  }

  getRemarks(ticketId: number): Observable<string> {
    return this.http.get(`${this.apiUrl}/remarks/${ticketId}`, {
      headers: this.getAuthHeaders(),
      responseType: 'text'
    }).pipe(
      tap(response => console.log(`Remarks for Ticket ${ticketId}:`, response)),
      catchError(error => {
        console.error(`Error fetching remarks for ticket ${ticketId}:`, error);
        return throwError(() => error);
      })
    );
  }



  getPendingTickets(): Observable<any> {
    return this.http.get(`${this.apiUrl}/engineer/pending`, { headers: this.getAuthHeaders() }).pipe(
      tap(response => console.log('Pending Tickets:', response)),
      catchError(error => {
        console.error('Error fetching pending tickets:', error);
        return throwError(error);
      })
    );
  }

  getOldPendingTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/pending/old`);
  }  

  getTicketsByEngineerAndStatus(engineerId: number, status: string = 'ALL'): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/engineer/${engineerId}?status=${status}`);
  }
  
  markAsCompleted(ticketId: number, remarks: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${ticketId}/complete`, {
      engineerRemarks: remarks
    }, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(response => console.log(`Ticket ${ticketId} marked as completed:`, response)),
      catchError(error => {
        console.error(`Error completing ticket ${ticketId}:`, error);
        return throwError(() => error);
      })
    );
  }

  getMyTickets(status: string): Observable<Ticket[]> {
    const sanitized = status.trim().toUpperCase();
    return this.http.get<Ticket[]>(`${this.apiUrl}/engineer/my-tickets?status=${sanitized}`, {
      headers: this.getAuthHeaders()
    });
  }
  
  closeTicket(ticketId: number): Observable<any> {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.put(`${this.apiUrl}/${ticketId}/close`,null,{
      headers,
      // responseType:'text' as 'json'
    });
  }

  updateTicket(ticketId: number, updatedTicket: any) {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.put<Ticket>(
      `${this.apiUrl}/${ticketId}/update`,
      updatedTicket,
      { headers }
    );
  }
  

}
