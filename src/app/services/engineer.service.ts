import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = environment.baseUrl;
  private apiUrl = `${this.baseUrl}api/users`; 

  constructor(private http: HttpClient) {}

  registerEngineer(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  } 

  loginEngineer(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }
}
