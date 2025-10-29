import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators'; 
import { tap, catchError } from 'rxjs/operators';
import { User } from '../components/model/user.model';
import { environment } from '../environments/environment';
import { Organization } from '../components/model/organization.model';

@Injectable({
  providedIn: 'root'
})

export class UserService {
  private baseUrl = environment.baseUrl;
  private apiUrl = `${this.baseUrl}api/users`;
  private userAddedSource = new BehaviorSubject<boolean>(false);
  userAdded$ = this.userAddedSource.asObservable();

  constructor(private http: HttpClient) { }

  notifyUserAdded() {
    this.userAddedSource.next(true);
  }


  resetUserAdded() {
    this.userAddedSource.next(false);
  }

  registerUser(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  // getRoleFromToken(): string | null {
  //   const token = localStorage.getItem('token');
  //   if (!token) return null;

  //   try {
  //     const payload = token.split('.')[1];
  //     const decodedPayload = atob(payload); 
  //     const payloadObject = JSON.parse(decodedPayload);
  //     return payloadObject.role || null;
  //   } catch (e) {
  //     console.error('Error decoding token', e);
  //     return null;
  //   }
  // }


  login(credentials: { username: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('token', response.token);

          if (response.role) {
            localStorage.setItem('role', response.role);
            console.log('Role stored:', response.role);
          } else {
            console.warn('No role in login response');
          }
        }
      }),
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An error occurred during login';

        if (error.status === 401 && error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.status === 0) {
          errorMessage = 'Server is unreachable. Please try again later.';
        }

        alert(errorMessage);

        return throwError(() => new Error(errorMessage));
      })
    );
  }


  toggleUserActive(userId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.put(`${this.apiUrl}/users/${userId}/toggle-active`, {}, { headers });
  }

  getAllEngineers(): Observable<User[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
    return this.http.get<User[]>(`${this.apiUrl}/engineers`, { headers });
  }

  getOrganizations(): Observable<Organization[]> {
    return this.http.get<Organization[]>(`${this.apiUrl}/organizations`);
  }

  addOrganization(org: Organization): Observable<any> {
    const token = localStorage.getItem('token');
  
    return new Observable(observer => {
      // If user already entered lat/lng manually, use them directly
      if (org.latitude !== undefined && org.longitude !== undefined) {
        this.http.post(`${this.apiUrl}/organizations`, org, {
          headers: new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          })
        }).subscribe({
          next: (res) => {
            observer.next(res);
            observer.complete();
          },
          error: (err) => observer.error(err)
        });
      } else if (navigator.geolocation) {
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const orgWithLocation = {
              ...org,
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            };
  
            this.http.post(`${this.apiUrl}/organizations`, orgWithLocation, {
              headers: new HttpHeaders({
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              })
            }).subscribe({
              next: (res) => {
                observer.next(res);
                observer.complete();
              },
              error: (err) => observer.error(err)
            });
          },
          (error) => {
            observer.error('Location access denied or unavailable');
          }
        );
      } else {
        observer.error('Geolocation not supported by browser');
      }
    });
  }
  


  getNearestOrganization(lat: number, lng: number): Observable<Organization> {
    return this.http.get<Organization>(`${this.apiUrl}/filtered-organizations`, {
      params: { lat, lng }
    });
  }
  
  

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/all-users`);
  }

  getAllGroups(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/groups`);
  }

  toggleActiveStatus(userId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/toggle/${userId}`, {});
  }

  resetPassword(userId: number, newPassword: string) {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.put(`${this.apiUrl}/${userId}/reset-password`, {
      newPassword,
    }, { headers });
  }

  getAvailableRoles(): Observable<string[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.get<string[]>(`${this.apiUrl}/roles`, { headers }).pipe(
      map((roles: string[]) => roles.filter(role => role === 'SERVICE' || role === 'ENGINEER'))
    );
  }


  // getUsers(searchText: string = '', page: number = 0, size: number = 10): Observable<{ users: User[]; total: number }> {
  //   let params = new HttpParams()
  //     .set('page', page.toString())
  //     .set('size', size.toString());

  //   if (searchText) {
  //     params = params.set('search', searchText);
  //   }

  //   return this.http.get<{ users: User[]; total: number }>(`${this.baseUrl}`, { params });
  // }

  // toggleActive(userId: number, active: boolean): Observable<any> {
  //   return this.http.patch(`${this.baseUrl}/${userId}/active`, { active });
  // }

  // resetPassword(userId: number): Observable<any> {
  //   return this.http.post(`${this.baseUrl}/${userId}/reset-password`, {});
  // }
}