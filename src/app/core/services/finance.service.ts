import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// ── URL base da API ── Alterar para o teu domínio em produção
const API = 'http://localhost/financas-backend';

@Injectable({ providedIn: 'root' })
export class FinanceService {
  constructor(private http: HttpClient) {}

  // ── Dashboard ──
  getSummary(month: string): Observable<any> {
    return this.http.get(`${API}/reports/summary.php`, { params: { month } });
  }

  // ── Transacções ──
  getTransactions(filters: any = {}): Observable<any[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params = params.set(k, v as string); });
    return this.http.get<any[]>(`${API}/transactions/index.php`, { params });
  }

  createTransaction(data: any): Observable<any> {
    return this.http.post(`${API}/transactions/index.php`, data);
  }

  updateTransaction(id: number, data: any): Observable<any> {
    return this.http.put(`${API}/transactions/index.php`, data, { params: { id } });
  }

  deleteTransaction(id: number): Observable<any> {
    return this.http.delete(`${API}/transactions/index.php`, { params: { id } });
  }

  // ── Categorias ──
  getCategories(type?: string): Observable<any[]> {
    const params: any = type ? { type } : {};
    return this.http.get<any[]>(`${API}/categories/index.php`, { params });
  }

  createCategory(data: any): Observable<any> {
    return this.http.post(`${API}/categories/index.php`, data);
  }

  updateCategory(id: number, data: any): Observable<any> {
    return this.http.put(`${API}/categories/index.php`, data, { params: { id } });
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete(`${API}/categories/index.php`, { params: { id } });
  }

  // ── Metas ──
  getGoals(): Observable<any[]> {
    return this.http.get<any[]>(`${API}/goals/index.php`);
  }

  createGoal(data: any): Observable<any> {
    return this.http.post(`${API}/goals/index.php`, data);
  }

  updateGoal(id: number, data: any): Observable<any> {
    return this.http.put(`${API}/goals/index.php`, data, { params: { id } });
  }

  depositGoal(id: number, deposit: number): Observable<any> {
    return this.http.put(`${API}/goals/index.php`, { deposit }, { params: { id } });
  }

  deleteGoal(id: number): Observable<any> {
    return this.http.delete(`${API}/goals/index.php`, { params: { id } });
  }

  // ── Orçamentos ──
  getBudgets(month: string): Observable<any[]> {
    return this.http.get<any[]>(`${API}/budgets/index.php`, { params: { month } });
  }

  saveBudget(data: any): Observable<any> {
    return this.http.post(`${API}/budgets/index.php`, data);
  }

  deleteBudget(id: number): Observable<any> {
    return this.http.delete(`${API}/budgets/index.php`, { params: { id } });
  }

  // ── Exportação CSV ──
  getExportCsvUrl(from: string, to: string): string {
    const token = localStorage.getItem('token') ?? '';
    return `${API}/reports/export-csv.php?token=${token}&from=${from}&to=${to}`;
  }

  // ── Exportação PDF ──
  getExportPdfUrl(from: string, to: string): string {
    const token = localStorage.getItem('token') ?? '';
    return `${API}/reports/export-pdf.php?token=${token}&from=${from}&to=${to}`;
  }
}
