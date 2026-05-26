import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';
import { I18nService } from '../../core/services/theme.service';

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="fade-in">
  <div class="page-header">
    <div class="page-title">
      <h2>{{i18n.t('budgets')}}</h2>
      <p>{{i18n.t('budget-desc')}}</p>
    </div>
    <div style="display:flex;gap:12px;align-items:center">
      <input type="month" class="form-control" [(ngModel)]="selectedMonth" (change)="load()">
      <button class="btn btn-primary" (click)="openModal()">＋ {{i18n.t('new-budget')}}</button>
    </div>
  </div>

  <div class="page-loader" *ngIf="loading">
    <div class="spinner"></div> {{i18n.t('loading')}}
  </div>

  <!-- Lista de orçamentos -->
  <div class="budgets-grid stagger" *ngIf="!loading">

    <div class="budget-card slide-up" *ngFor="let b of budgets" [class.exceeded]="b.pct >= 100" [class.warning]="b.pct >= 80 && b.pct < 100">
      <div class="budget-header">
        <div class="budget-cat">
          <span class="cat-dot" [style.background]="b.color"></span>
          <strong>{{b.category_name}}</strong>
        </div>
        <button class="btn-icon-sm danger" (click)="confirmDelete(b)" title="{{i18n.t('delete')}}">🗑</button>
      </div>

      <div class="budget-amounts">
        <div class="amount-row">
          <span class="amount-label">{{i18n.t('budget')}}</span>
          <span class="amount-val accent">{{fmtKz(b.budget)}}</span>
        </div>
        <div class="amount-row">
          <span class="amount-label">{{i18n.t('spent')}}</span>
          <span class="amount-val" [class.danger-text]="b.pct >= 100">{{fmtKz(b.spent)}}</span>
        </div>
        <div class="amount-row">
          <span class="amount-label">{{i18n.t('remaining')}}</span>
          <span class="amount-val" [class.success-text]="b.remaining > 0" [class.danger-text]="b.remaining < 0">
            {{fmtKz(b.remaining)}}
          </span>
        </div>
      </div>

      <div class="progress-wrap">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill"
            [style.width]="(b.pct > 100 ? 100 : b.pct) + '%'"
            [class.fill-ok]="b.pct < 80"
            [class.fill-warn]="b.pct >= 80 && b.pct < 100"
            [class.fill-danger]="b.pct >= 100">
          </div>
        </div>
        <div class="progress-labels">
          <span [class.danger-text]="b.pct >= 100">
            {{b.pct >= 100 ? i18n.t('budget-exceeded') : b.pct + '%'}}
          </span>
          <span class="muted">{{b.pct}}% {{i18n.t('spent').toLowerCase()}}</span>
        </div>
      </div>
    </div>

    <!-- Vazio -->
    <div class="empty-state-full" *ngIf="!budgets.length">
      <div class="empty-icon">💰</div>
      <h3>{{i18n.t('no-budgets')}}</h3>
      <p>{{i18n.t('budget-desc')}}</p>
      <button class="btn btn-primary" (click)="openModal()">＋ {{i18n.t('set-budget')}}</button>
    </div>
  </div>

  <!-- ── Modal ── -->
  <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
    <div class="modal" (click)="$event.stopPropagation()">
      <div class="modal-header">
        <h3>{{i18n.t('new-budget')}}</h3>
        <button class="modal-close" (click)="closeModal()">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>{{i18n.t('category')}}</label>
          <select class="form-control" [(ngModel)]="form.category_id">
            <option value="">{{i18n.t('select-category')}}</option>
            <option *ngFor="let c of expenseCategories" [value]="c.id">{{c.name}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{i18n.t('month')}}</label>
          <input type="month" class="form-control" [(ngModel)]="form.month">
        </div>
        <div class="form-group">
          <label>{{i18n.t('budget')}} (Kz)</label>
          <input type="number" class="form-control" [(ngModel)]="form.amount" min="1" placeholder="Ex: 50000">
        </div>
        <div class="error-msg" *ngIf="errorMsg">{{errorMsg}}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" (click)="closeModal()">{{i18n.t('cancel')}}</button>
        <button class="btn btn-primary" (click)="save()" [disabled]="saving">
          {{saving ? i18n.t('loading') : i18n.t('save')}}
        </button>
      </div>
    </div>
  </div>

  <!-- Modal confirmação delete -->
  <div class="modal-overlay" *ngIf="deleteTarget" (click)="deleteTarget=null">
    <div class="modal modal-sm" (click)="$event.stopPropagation()">
      <h3>{{i18n.t('delete')}} {{i18n.t('budget')}}</h3>
      <p>{{i18n.t('delete-confirm-msg')}} <strong>{{deleteTarget?.category_name}}</strong>? {{i18n.t('action-irreversible')}}</p>
      <div class="modal-footer">
        <button class="btn btn-ghost" (click)="deleteTarget=null">{{i18n.t('cancel')}}</button>
        <button class="btn btn-danger" (click)="doDelete()">{{i18n.t('delete')}}</button>
      </div>
    </div>
  </div>
</div>
  `,
  styles: [`
    .page-header { display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:28px;gap:16px;flex-wrap:wrap;
      h2{font-family:var(--font-display);font-size:1.6rem;color:var(--text-primary);margin:0;}
      p{color:var(--text-muted);font-size:.9rem;margin:4px 0 0;}
    }
    .budgets-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px; }

    .budget-card {
      background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);padding:20px;
      transition:var(--transition);
      &.exceeded { border-color:var(--danger);background:var(--danger-bg); }
      &.warning  { border-color:#f59e0b; }
    }
    .budget-header { display:flex;align-items:center;justify-content:space-between;margin-bottom:16px; }
    .budget-cat { display:flex;align-items:center;gap:8px; strong{font-size:.95rem;color:var(--text-primary);} }
    .cat-dot { width:12px;height:12px;border-radius:50%;flex-shrink:0; }

    .budget-amounts { display:flex;flex-direction:column;gap:8px;margin-bottom:16px; }
    .amount-row { display:flex;justify-content:space-between;align-items:center; }
    .amount-label { font-size:.8rem;color:var(--text-muted); }
    .amount-val { font-family:var(--font-mono);font-size:.9rem;font-weight:600;color:var(--text-primary); }
    .accent { color:var(--accent) !important; }
    .success-text { color:var(--success) !important; }
    .danger-text { color:var(--danger) !important; }

    .progress-wrap { margin-top:4px; }
    .progress-bar-bg { height:8px;background:var(--bg-elevated);border-radius:99px;overflow:hidden;margin-bottom:8px; }
    .progress-bar-fill { height:100%;border-radius:99px;transition:width .5s ease; }
    .fill-ok     { background:var(--success); }
    .fill-warn   { background:#f59e0b; }
    .fill-danger { background:var(--danger); }
    .progress-labels { display:flex;justify-content:space-between;font-size:.75rem; }
    .muted { color:var(--text-muted); }

    .btn-icon-sm { background:none;border:none;cursor:pointer;font-size:.9rem;padding:4px;border-radius:var(--radius-md);opacity:.6;transition:var(--transition);
      &.danger:hover{opacity:1;background:var(--danger-bg);}
    }

    .empty-state-full { grid-column:1/-1;text-align:center;padding:60px 20px;
      .empty-icon{font-size:3rem;margin-bottom:16px;}
      h3{color:var(--text-primary);margin-bottom:8px;}
      p{color:var(--text-muted);margin-bottom:24px;font-size:.9rem;}
    }

    /* Modal */
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px; }
    .modal { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);width:100%;max-width:440px;overflow:hidden;
      &.modal-sm{max-width:380px;padding:24px;}
      h3{margin:0 0 12px;color:var(--text-primary);}
      p{color:var(--text-secondary);font-size:.9rem;margin:0 0 20px;line-height:1.6;}
    }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:20px 24px 0; h3{margin:0;} }
    .modal-close { background:none;border:none;font-size:1.1rem;cursor:pointer;color:var(--text-muted);padding:4px; }
    .modal-body { padding:20px 24px; }
    .modal-footer { display:flex;gap:12px;justify-content:flex-end;padding:0 24px 20px; }

    .form-group { margin-bottom:16px; label{display:block;font-size:.85rem;font-weight:500;color:var(--text-secondary);margin-bottom:6px;} }
    .form-control { width:100%;background:var(--bg-elevated);border:1px solid var(--bg-border);border-radius:var(--radius-md);padding:10px 12px;color:var(--text-primary);font-size:.875rem;outline:none;box-sizing:border-box;
      &:focus{border-color:var(--accent);}
    }
    .error-msg { background:var(--danger-bg);border:1px solid var(--danger);border-radius:var(--radius-md);padding:10px 14px;color:var(--danger);font-size:.85rem;margin-top:8px; }

    .btn { display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:var(--radius-md);font-size:.875rem;font-weight:600;cursor:pointer;border:none;transition:var(--transition); }
    .btn-primary { background:var(--accent);color:#000; &:hover{opacity:.9;} }
    .btn-ghost { background:var(--bg-elevated);color:var(--text-primary);border:1px solid var(--bg-border); }
    .btn-danger { background:var(--danger);color:#fff; }
    .btn:disabled { opacity:.5;cursor:not-allowed; }

    .page-loader { display:flex;align-items:center;gap:12px;color:var(--text-muted);padding:40px 0; }
    .spinner { width:20px;height:20px;border:2px solid var(--bg-border);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite; }
    @keyframes spin{to{transform:rotate(360deg);}}
    .fade-in{animation:fadeIn .4s ease;}
    .stagger>*{animation:slideUp .4s ease both;}
    .stagger>*:nth-child(1){animation-delay:.05s}
    .stagger>*:nth-child(2){animation-delay:.1s}
    .stagger>*:nth-child(3){animation-delay:.15s}
    .stagger>*:nth-child(4){animation-delay:.2s}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  `]
})
export class BudgetsComponent implements OnInit {
  budgets: any[] = [];
  expenseCategories: any[] = [];
  loading = false;
  saving = false;
  showModal = false;
  deleteTarget: any = null;
  errorMsg = '';
  selectedMonth = new Date().toISOString().slice(0, 7);

  form = { category_id: '', month: this.selectedMonth, amount: null as any };

  constructor(public i18n: I18nService, private finance: FinanceService) {}

  ngOnInit() {
    this.load();
    this.finance.getCategories('expense').subscribe(cats => this.expenseCategories = cats);
  }

  load() {
    this.loading = true;
    this.finance.getBudgets(this.selectedMonth).subscribe({
      next: d => { this.budgets = d; this.loading = false; },
      error: () => this.loading = false
    });
  }

  openModal() {
    this.form = { category_id: '', month: this.selectedMonth, amount: null };
    this.errorMsg = '';
    this.showModal = true;
  }

  closeModal() { this.showModal = false; }

  save() {
    if (!this.form.category_id) { this.errorMsg = 'Selecciona uma categoria'; return; }
    if (!this.form.amount || this.form.amount <= 0) { this.errorMsg = 'Montante inválido'; return; }
    this.saving = true;
    this.finance.saveBudget(this.form).subscribe({
      next: () => { this.saving = false; this.closeModal(); this.load(); },
      error: (e) => { this.errorMsg = e.error?.error ?? 'Erro'; this.saving = false; }
    });
  }

  confirmDelete(b: any) { this.deleteTarget = b; }

  doDelete() {
    if (!this.deleteTarget) return;
    this.finance.deleteBudget(this.deleteTarget.id).subscribe({
      next: () => { this.budgets = this.budgets.filter(b => b.id !== this.deleteTarget.id); this.deleteTarget = null; },
      error: () => this.deleteTarget = null
    });
  }

  fmtKz(v: number): string {
    return Number(v).toLocaleString('pt-AO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' Kz';
  }
}
