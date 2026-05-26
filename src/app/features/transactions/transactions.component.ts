import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';
import { I18nService } from '../../core/services/theme.service';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
<div class="fade-in">
  <div class="page-header">
    <div class="page-title">
      <h2>{{i18n.t('transactions')}}</h2>
      <p>{{filtered.length}} {{i18n.t('transactions-found')}}</p>
    </div>
    <div class="header-actions">
      <button class="btn btn-secondary" (click)="exportCsv()">📤 CSV</button>
      <button class="btn btn-secondary" (click)="exportPdf()">📄 PDF</button>
      <button class="btn btn-primary"   (click)="openModal()">＋ {{i18n.t('add')}}</button>
    </div>
  </div>

  <!-- Filtros -->
  <div class="card filters-card">
    <div class="filters-row">
      <input class="form-control" type="text" [(ngModel)]="filters.search" (input)="applyFilters()" [placeholder]="'🔍 '+i18n.t('search-notes')">
      <select class="form-control" [(ngModel)]="filters.type" (change)="applyFilters()">
        <option value="">{{i18n.t('all')}}</option>
        <option value="income">{{i18n.t('income')}}</option>
        <option value="expense">{{i18n.t('expense')}}</option>
      </select>
      <select class="form-control" [(ngModel)]="filters.category_id" (change)="applyFilters()">
        <option value="">{{i18n.t('category')}}</option>
        <option *ngFor="let c of categories" [value]="c.id">{{c.name}}</option>
      </select>
      <input class="form-control" type="date" [(ngModel)]="filters.from" (change)="applyFilters()" [title]="i18n.t('date-from')">
      <input class="form-control" type="date" [(ngModel)]="filters.to"   (change)="applyFilters()" [title]="i18n.t('date-to')">
      <button class="btn btn-ghost btn-sm" (click)="resetFilters()">✕ {{i18n.t('filter')}}</button>
    </div>
  </div>

  <div class="page-loader" *ngIf="loading"><div class="spinner"></div></div>

  <div class="card" *ngIf="!loading">
    <div class="table-wrapper">
      <table>
        <thead><tr>
          <th>{{i18n.t('date')}}</th>
          <th>{{i18n.t('type')}}</th>
          <th>{{i18n.t('category')}}</th>
          <th>{{i18n.t('notes')}}</th>
          <th class="text-right">{{i18n.t('amount')}} (Kz)</th>
          <th></th>
        </tr></thead>
        <tbody>
          <tr *ngFor="let t of paginated">
            <td class="text-muted mono">{{t.date | date:'dd/MM/yyyy'}}</td>
            <td>
              <span class="badge" [class.badge-income]="t.type==='income'" [class.badge-expense]="t.type==='expense'">
                {{t.type==='income'?'↑ '+i18n.t('income'):'↓ '+i18n.t('expense')}}
              </span>
            </td>
            <td>
              <span class="cat-badge" *ngIf="t.category_name" [style.background]="t.category_color+'22'" [style.color]="t.category_color">{{t.category_name}}</span>
              <span class="text-muted" *ngIf="!t.category_name">—</span>
            </td>
            <td class="text-muted notes-cell">{{t.notes||'—'}}</td>
            <td class="text-right" [class.amount-income]="t.type==='income'" [class.amount-expense]="t.type==='expense'">
              {{t.type==='income'?'+':'-'}}{{fmt(t.amount)}}
            </td>
            <td>
              <div class="row-actions">
                <button class="btn btn-ghost btn-icon btn-sm" (click)="openModal(t)">✏️</button>
                <button class="btn btn-danger btn-icon btn-sm" (click)="remove(t)">🗑</button>
              </div>
            </td>
          </tr>
          <tr *ngIf="!filtered.length">
            <td colspan="6">
              <div class="empty-state">
                <div class="empty-icon">💸</div>
                <h4>{{i18n.t('no-transactions')}}</h4>
                <p>{{i18n.t('add')}} {{i18n.t('transactions').toLowerCase()}}</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="pagination" *ngIf="totalPages>1">
      <button class="btn btn-ghost btn-sm" (click)="page=page-1" [disabled]="page===1">← </button>
      <span class="text-muted">{{page}} / {{totalPages}}</span>
      <button class="btn btn-ghost btn-sm" (click)="page=page+1" [disabled]="page===totalPages"> →</button>
    </div>
  </div>
</div>

<!-- Modal -->
<div class="modal-overlay" *ngIf="showModal" (click)="closeModal($event)">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h3>{{editing ? i18n.t('edit-transaction') : i18n.t('add-transaction')}}</h3>
      <button class="modal-close" (click)="closeModal()">✕</button>
    </div>
    <div class="alert alert-danger" *ngIf="modalError">{{modalError}}</div>
    <form [formGroup]="form" (ngSubmit)="save()">
      <div class="type-toggle">
        <button type="button" class="toggle-btn" [class.active-income]="form.get('type')?.value==='income'" (click)="form.get('type')?.setValue('income')">
          ↑ {{i18n.t('income')}}
        </button>
        <button type="button" class="toggle-btn" [class.active-expense]="form.get('type')?.value==='expense'" (click)="form.get('type')?.setValue('expense')">
          ↓ {{i18n.t('expense')}}
        </button>
      </div>
      <div class="grid-2">
        <div class="form-group">
          <label>{{i18n.t('amount')}} (Kz)</label>
          <input class="form-control" type="number" formControlName="amount" placeholder="0.00" min="0.01" step="0.01">
          <span class="form-error" *ngIf="form.get('amount')?.invalid && form.get('amount')?.touched">{{i18n.t('amount')}} {{i18n.t('error').toLowerCase()}}</span>
        </div>
        <div class="form-group">
          <label>{{i18n.t('date')}}</label>
          <input class="form-control" type="date" formControlName="date">
        </div>
      </div>
      <div class="form-group">
        <label>{{i18n.t('category')}}</label>
        <select class="form-control" formControlName="category_id">
          <option value="">{{i18n.t('select-category')}}</option>
          <ng-container *ngFor="let c of categories">
            <option *ngIf="c.type===form.get('type')?.value" [value]="c.id">{{c.name}}</option>
          </ng-container>
        </select>
        <span class="form-error" *ngIf="form.get('category_id')?.invalid && form.get('category_id')?.touched">{{i18n.t('category')}} {{i18n.t('error').toLowerCase()}}</span>
      </div>
      <div class="form-group">
        <label>{{i18n.t('notes')}}</label>
        <input class="form-control" type="text" formControlName="notes" placeholder="...">
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-ghost" (click)="closeModal()">{{i18n.t('cancel')}}</button>
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          <span class="spinner-sm" *ngIf="saving"></span>
          {{saving ? i18n.t('loading') : i18n.t('save')}}
        </button>
      </div>
    </form>
  </div>
</div>
  `,
  styles: [`
    .page-header { display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:24px;gap:16px;flex-wrap:wrap;
      h2{font-family:var(--font-display);font-size:1.7rem;color:var(--text-primary);margin:0;}
      p{color:var(--text-muted);font-size:.875rem;margin:4px 0 0;}
    }
    .header-actions { display:flex;gap:10px;flex-wrap:wrap; }
    .filters-card { margin-bottom:20px;padding:16px; }
    .filters-row { display:flex;gap:10px;align-items:center;flex-wrap:wrap; }
    .filters-row .form-control { min-width:130px;flex:1; }
    .notes-cell { max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
    .cat-badge { padding:2px 8px;border-radius:99px;font-size:.76rem;font-weight:500; }
    .mono { font-family:var(--font-mono);font-size:.84rem; }
    .row-actions { display:flex;gap:6px;justify-content:flex-end; }
    .pagination { display:flex;align-items:center;justify-content:center;gap:16px;padding:16px;border-top:1px solid var(--bg-border); }
    .type-toggle { display:flex;border:1px solid var(--bg-border);border-radius:var(--radius-md);overflow:hidden;margin-bottom:20px; }
    .toggle-btn { flex:1;padding:10px;background:var(--bg-elevated);border:none;color:var(--text-secondary);cursor:pointer;font-family:var(--font-body);font-size:.9rem;font-weight:500;transition:var(--transition);
      &.active-income{background:var(--success-bg);color:var(--success);}
      &.active-expense{background:var(--danger-bg);color:var(--danger);}
    }
    .grid-2 { display:grid;grid-template-columns:1fr 1fr;gap:16px; }
    .form-group { margin-bottom:16px; label{display:block;font-size:.84rem;font-weight:500;color:var(--text-secondary);margin-bottom:6px;} }
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px; }
    .modal { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);width:100%;max-width:480px;overflow:hidden; }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:20px 24px 16px; h3{margin:0;font-family:var(--font-display);} }
    .modal-close { background:none;border:none;font-size:1.1rem;cursor:pointer;color:var(--text-muted); }
    .modal-footer { display:flex;gap:12px;justify-content:flex-end;padding:16px 24px 24px; }
    form { padding:0 24px; }
    .alert { margin:0 24px 16px;padding:10px 14px;border-radius:var(--radius-md);font-size:.85rem; }
    .alert-danger { background:var(--danger-bg);border:1px solid var(--danger);color:var(--danger); }
    .form-control { width:100%;background:var(--bg-elevated);border:1px solid var(--bg-border);border-radius:var(--radius-md);padding:10px 12px;color:var(--text-primary);font-size:.875rem;outline:none;box-sizing:border-box;font-family:var(--font-body);
      &:focus{border-color:var(--accent);}
    }
    .form-error { font-size:.76rem;color:var(--danger);margin-top:4px;display:block; }
    .btn { display:inline-flex;align-items:center;gap:6px;padding:9px 18px;border-radius:var(--radius-md);font-size:.875rem;font-weight:600;cursor:pointer;border:none;transition:var(--transition);font-family:var(--font-body); }
    .btn-primary { background:var(--accent);color:#000;&:hover{opacity:.9;} }
    .btn-ghost { background:var(--bg-elevated);color:var(--text-primary);border:1px solid var(--bg-border); }
    .btn-secondary { background:var(--bg-elevated);color:var(--text-secondary);border:1px solid var(--bg-border);&:hover{color:var(--text-primary);border-color:var(--accent);} }
    .btn-danger { background:var(--danger-bg);color:var(--danger);border:1px solid transparent; }
    .btn-sm { padding:6px 12px;font-size:.8rem; }
    .btn-icon { padding:6px 8px; }
    .btn:disabled { opacity:.5;cursor:not-allowed; }
    .spinner-sm { width:14px;height:14px;border:2px solid rgba(0,0,0,.3);border-top-color:#000;border-radius:50%;animation:spin .7s linear infinite; }
    .page-loader { display:flex;align-items:center;gap:12px;color:var(--text-muted);padding:40px 0; }
    .spinner { width:20px;height:20px;border:2px solid var(--bg-border);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite; }
    @keyframes spin{to{transform:rotate(360deg);}}
    .fade-in{animation:fadeIn .4s ease;}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  `]
})
export class TransactionsComponent implements OnInit {
  transactions: any[] = [];
  filtered: any[] = [];
  categories: any[] = [];
  loading = true;
  showModal = false;
  editing: any = null;
  saving = false;
  modalError = '';
  page = 1;
  pageSize = 15;
  filters = { search: '', type: '', category_id: '', from: '', to: '' };
  form!: FormGroup;

  constructor(public i18n: I18nService, private finance: FinanceService, private fb: FormBuilder) {}

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.loading = true;
    this.finance.getCategories().subscribe(c => this.categories = c);
    this.finance.getTransactions().subscribe({
      next: t => { this.transactions = t; this.applyFilters(); this.loading = false; },
      error: () => this.loading = false
    });
  }

  applyFilters() {
    let r = [...this.transactions];
    if (this.filters.search)      r = r.filter(t => t.notes?.toLowerCase().includes(this.filters.search.toLowerCase()));
    if (this.filters.type)        r = r.filter(t => t.type === this.filters.type);
    if (this.filters.category_id) r = r.filter(t => t.category_id == this.filters.category_id);
    if (this.filters.from)        r = r.filter(t => t.date >= this.filters.from);
    if (this.filters.to)          r = r.filter(t => t.date <= this.filters.to);
    this.filtered = r; this.page = 1;
  }

  resetFilters() { this.filters = { search:'', type:'', category_id:'', from:'', to:'' }; this.applyFilters(); }

  get paginated() { return this.filtered.slice((this.page-1)*this.pageSize, this.page*this.pageSize); }
  get totalPages() { return Math.ceil(this.filtered.length/this.pageSize); }

  openModal(t?: any) {
    this.editing = t ?? null;
    this.modalError = '';
    this.form = this.fb.group({
      type:        [t?.type ?? 'expense'],
      amount:      [t?.amount ?? '', [Validators.required, Validators.min(0.01)]],
      category_id: [t?.category_id ? String(t.category_id) : '', Validators.required],
      date:        [t?.date ?? new Date().toISOString().slice(0,10)],
      notes:       [t?.notes ?? ''],
    });
    this.showModal = true;
  }

  closeModal(e?: any) {
    if (e && e.target !== e.currentTarget) return;
    this.showModal = false;
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true; this.modalError = '';
    const val = { ...this.form.value, amount: Number(this.form.value.amount), category_id: Number(this.form.value.category_id) };
    const call = this.editing
      ? this.finance.updateTransaction(this.editing.id, val)
      : this.finance.createTransaction(val);
    call.subscribe({
      next: () => { this.saving = false; this.showModal = false; this.loadAll(); },
      error: err => { this.saving = false; this.modalError = err.error?.error ?? 'Erro ao guardar'; }
    });
  }

  remove(t: any) {
    if (!confirm(`${this.i18n.t('delete-transaction')}?`)) return;
    this.finance.deleteTransaction(t.id).subscribe(() => this.loadAll());
  }

  exportCsv() {
    const from = this.filters.from || new Date().toISOString().slice(0,7)+'-01';
    const to   = this.filters.to   || new Date().toISOString().slice(0,10);
    window.open(this.finance.getExportCsvUrl(from, to), '_blank');
  }

  exportPdf() {
    const from = this.filters.from || new Date().toISOString().slice(0,7)+'-01';
    const to   = this.filters.to   || new Date().toISOString().slice(0,10);
    window.open(this.finance.getExportPdfUrl(from, to), '_blank');
  }

  fmt(v: number) { return Number(v).toLocaleString('pt-AO', { minimumFractionDigits:2, maximumFractionDigits:2 }); }
}
