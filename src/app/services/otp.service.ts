import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OtpService {

  private baseUrl = environment.baseUrl;
  private apiUrl = `${this.baseUrl}api/otp`;

  constructor(private http:HttpClient) { }

  sendOtp(phoneNumber: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/send`, { phoneNumber });
  }

  verifyOtp(phoneNumber: string, otpCode: string): Observable<{verified:boolean}> {
    return this.http.post<{verified:boolean}>(`${this.apiUrl}/verify`, { phoneNumber, otpCode });
  }
}
