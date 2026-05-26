import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = 'http://localhost/financas-backend';

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private http: HttpClient) {}

  getStats(): Observable<any> {
    return this.http.get(`${API}/admin/stats.php`);
  }

  getUsers(filters: any = {}): Observable<any[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) params = params.set(k, v as string);
    });
    return this.http.get<any[]>(`${API}/admin/users.php`, { params });
  }

  updateUser(id: number, data: any): Observable<any> {
    return this.http.put(`${API}/admin/users.php`, data, { params: { id } });
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${API}/admin/users.php`, { params: { id } });
  }
}
