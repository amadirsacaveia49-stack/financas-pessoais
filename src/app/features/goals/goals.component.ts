import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';
import { I18nService } from '../../core/services/theme.service';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
<div class="fade-in">
  <div class="page-header">
    <div class="page-title">
      <h2>{{i18n.t('goals')}}</h2>
      <p>{{i18n.t('active-goals')}}: {{goals.length}}</p>
    </div>
    <button class="btn btn-primary" (click)="openModal()">＋ {{i18n.t('new-goal')}}</button>
  </div>

  <div class="page-loader" *ngIf="loading"><div class="spinner"></div></div>

  <div class="stats-grid stagger" *ngIf="!loading && goals.length">
    <div class="stat-card" style="--c:var(--accent);--bg:var(--accent-subtle)">
      <div class="stat-icon">🎯</div>
      <div class="stat-label">{{i18n.t('goals')}}</div>
      <div class="stat-value">{{goals.length}}</div>
    </div>
    <div class="stat-card" style="--c:var(--success);--bg:var(--success-bg)">
      <div class="stat-icon">✅</div>
      <div class="stat-label">{{i18n.t('goal-reached')}}</div>
      <div class="stat-value">{{completed}}</div>
    </div>
    <div class="stat-card" style="--c:var(--info);--bg:var(--info-bg)">
      <div class="stat-icon">💰</div>
      <div class="stat-label">{{i18n.t('saved')}}</div>
      <div class="stat-value">{{fmt(totalSaved)}}</div>
      <div class="stat-sub">Kz</div>
    </div>
    <div class="stat-card" style="--c:var(--warning);--bg:var(--warning-bg)">
      <div class="stat-icon">🏁</div>
      <div class="stat-label">{{i18n.t('target')}}</div>
      <div class="stat-value">{{fmt(totalTarget)}}</div>
      <div class="stat-sub">Kz</div>
    </div>
  </div>

  <div class="goals-grid stagger" *ngIf="!loading">
    <div class="goal-card" *ngFor="let g of goals" [class.completed]="g.progress_pct>=100">
      <div class="goal-header">
        <div class="goal-emoji">{{g.progress_pct>=100?'🏆':'🎯'}}</div>
        <div class="goal-actions">
          <button class="btn btn-ghost btn-icon btn-sm" (click)="openDeposit(g)" *ngIf="g.progress_pct<100" title="{{i18n.t('deposit')}}">💵</button>
          <button class="btn btn-ghost btn-icon btn-sm" (click)="openModal(g)" title="{{i18n.t('edit')}}">✏️</button>
          <button class="btn btn-danger btn-icon btn-sm" (click)="remove(g)" title="{{i18n.t('delete')}}">🗑</button>
        </div>
      </div>
      <h3 class="goal-title">{{g.title}}</h3>
      <p class="goal-desc" *ngIf="g.description">{{g.description}}</p>
      <div class="goal-amounts">
        <div class="amount-block">
          <span class="amount-label">{{i18n.t('saved')}}</span>
          <span class="amount-value success">{{fmt(g.saved_amount)}} Kz</span>
        </div>
        <span class="divider">/ </span>
        <div class="amount-block">
          <span class="amount-label">{{i18n.t('target')}}</span>
          <span class="amount-value">{{fmt(g.target_amount)}} Kz</span>
        </div>
      </div>
      <div class="progress-bar" style="height:10px;margin-bottom:8px">
        <div class="progress-fill" [style.width]="(g.progress_pct>100?100:g.progress_pct)+'%'" [style.background]="pColor(+g.progress_pct)"></div>
      </div>
      <div class="flex-between">
        <span class="pct" [style.color]="pColor(+g.progress_pct)">{{g.progress_pct}}%</span>
        <span class="text-muted date-chip" *ngIf="g.deadline">🗓 {{g.deadline | date:'dd/MM/yyyy'}}</span>
      </div>
      <div class="completed-banner" *ngIf="g.progress_pct>=100">🏆 {{i18n.t('goal-reached')}}</div>
    </div>

    <div class="empty-state" style="grid-column:1/-1" *ngIf="!goals.length">
      <div class="empty-icon">🎯</div>
      <h4>{{i18n.t('no-goals')}}</h4>
      <button class="btn btn-primary" style="margin-top:16px" (click)="openModal()">{{i18n.t('create-goal')}}</button>
    </div>
  </div>
</div>

<!-- Modal meta -->
<div class="modal-overlay" *ngIf="showModal" (click)="closeModal($event)">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h3>{{editing ? i18n.t('edit') : i18n.t('new-goal')}}</h3>
      <button class="modal-close" (click)="closeModal()">✕</button>
    </div>
    <div class="alert alert-danger" *ngIf="modalError">{{modalError}}</div>
    <form [formGroup]="form" (ngSubmit)="save()">
      <div class="form-group">
        <label>{{i18n.t('name')}}</label>
        <input class="form-control" type="text" formControlName="title" placeholder="Ex: Fundo de emergência">
        <span class="form-error" *ngIf="form.get('title')?.invalid && form.get('title')?.touched">Obrigatório</span>
      </div>
      <div class="form-group">
        <label>{{i18n.t('description')}}</label>
        <input class="form-control" type="text" formControlName="description" placeholder="...">
      </div>
      <div class="grid-2">
        <div class="form-group">
          <label>{{i18n.t('target')}} (Kz)</label>
          <input class="form-control" type="number" formControlName="target_amount" placeholder="0" min="1">
          <span class="form-error" *ngIf="form.get('target_amount')?.invalid && form.get('target_amount')?.touched">Inválido</span>
        </div>
        <div class="form-group">
          <label>{{i18n.t('saved')}} (Kz)</label>
          <input class="form-control" type="number" formControlName="saved_amount" placeholder="0" min="0">
        </div>
      </div>
      <div class="form-group">
        <label>{{i18n.t('deadline')}}</label>
        <input class="form-control" type="date" formControlName="deadline">
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-ghost" (click)="closeModal()">{{i18n.t('cancel')}}</button>
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{saving ? i18n.t('loading') : i18n.t('save')}}
        </button>
      </div>
    </form>
  </div>
</div>

<!-- Modal depósito -->
<div class="modal-overlay" *ngIf="showDeposit" (click)="showDeposit=false">
  <div class="modal modal-sm" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h3>💵 {{i18n.t('deposit')}}</h3>
      <button class="modal-close" (click)="showDeposit=false">✕</button>
    </div>
    <div style="padding:0 24px">
      <p class="text-muted" style="margin-bottom:16px">{{depositGoal?.title}}</p>
      <div class="form-group">
        <label>{{i18n.t('amount')}} (Kz)</label>
        <input class="form-control" type="number" [(ngModel)]="depositAmount" placeholder="0" min="1">
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" (click)="showDeposit=false">{{i18n.t('cancel')}}</button>
      <button class="btn btn-primary" (click)="doDeposit()" [disabled]="!depositAmount||depositAmount<=0||saving">
        {{saving ? i18n.t('loading') : i18n.t('deposit')}}
      </button>
    </div>
  </div>
</div>
  `,
  styles: [`
    .page-header { display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:24px;gap:16px;flex-wrap:wrap;
      h2{font-family:var(--font-display);font-size:1.7rem;color:var(--text-primary);margin:0;}
      p{color:var(--text-muted);font-size:.875rem;margin:4px 0 0;}
    }
    .stats-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:24px; }
    .stat-card { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);padding:18px;
      .stat-icon{font-size:1.4rem;margin-bottom:8px;}
      .stat-label{font-size:.74rem;color:var(--text-muted);margin-bottom:4px;text-transform:uppercase;letter-spacing:.05em;}
      .stat-value{font-family:var(--font-mono);font-size:1.2rem;color:var(--c,var(--accent));font-weight:700;}
      .stat-sub{font-size:.7rem;color:var(--text-muted);margin-top:2px;}
    }
    .goals-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:20px; }
    .goal-card { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);padding:22px;transition:var(--transition);
      &:hover{transform:translateY(-2px);box-shadow:var(--shadow-md);border-color:var(--accent-dim);}
      &.completed{border-color:rgba(52,211,153,.3);}
    }
    .goal-header { display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px; }
    .goal-emoji { font-size:1.8rem; }
    .goal-actions { display:flex;gap:4px;opacity:0;transition:var(--transition); }
    .goal-card:hover .goal-actions { opacity:1; }
    .goal-title { font-size:1.05rem;margin-bottom:6px;color:var(--text-primary); }
    .goal-desc  { font-size:.8rem;color:var(--text-muted);margin-bottom:16px; }
    .goal-amounts { display:flex;align-items:center;gap:8px;margin-bottom:16px;background:var(--bg-elevated);border-radius:var(--radius-md);padding:12px; }
    .amount-block { flex:1;text-align:center; }
    .amount-label { display:block;font-size:.68rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:3px; }
    .amount-value { font-family:var(--font-mono);font-size:.88rem;font-weight:600;color:var(--text-primary);&.success{color:var(--success);} }
    .divider { color:var(--text-muted);font-size:.8rem; }
    .pct { font-family:var(--font-mono);font-weight:700;font-size:.88rem; }
    .date-chip { font-size:.72rem; }
    .completed-banner { margin-top:14px;padding:9px;text-align:center;background:var(--success-bg);color:var(--success);border-radius:var(--radius-md);font-weight:600;font-size:.875rem; }
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px; }
    .modal { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);width:100%;max-width:480px;overflow:hidden;
      &.modal-sm{max-width:380px;}
    }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:20px 24px 16px; h3{margin:0;font-family:var(--font-display);} }
    .modal-close { background:none;border:none;font-size:1.1rem;cursor:pointer;color:var(--text-muted); }
    .modal-footer { display:flex;gap:12px;justify-content:flex-end;padding:16px 24px 24px; }
    form { padding:0 24px; }
    .alert { margin:0 24px 16px;padding:10px 14px;border-radius:var(--radius-md);font-size:.85rem; }
    .alert-danger { background:var(--danger-bg);border:1px solid var(--danger);color:var(--danger); }
    .form-control { width:100%;background:var(--bg-elevated);border:1px solid var(--bg-border);border-radius:var(--radius-md);padding:10px 12px;color:var(--text-primary);font-size:.875rem;outline:none;box-sizing:border-box;font-family:var(--font-body);&:focus{border-color:var(--accent);} }
    .form-group { margin-bottom:16px; label{display:block;font-size:.84rem;font-weight:500;color:var(--text-secondary);margin-bottom:6px;} }
    .form-error { font-size:.76rem;color:var(--danger);margin-top:4px;display:block; }
    .grid-2 { display:grid;grid-template-columns:1fr 1fr;gap:16px; }
    .btn { display:inline-flex;align-items:center;gap:6px;padding:9px 18px;border-radius:var(--radius-md);font-size:.875rem;font-weight:600;cursor:pointer;border:none;transition:var(--transition);font-family:var(--font-body); }
    .btn-primary { background:var(--accent);color:#000;&:hover{opacity:.9;} }
    .btn-ghost { background:var(--bg-elevated);color:var(--text-primary);border:1px solid var(--bg-border); }
    .btn-danger { background:var(--danger-bg);color:var(--danger);border:1px solid transparent; }
    .btn-sm { padding:6px 8px;font-size:.8rem; }
    .btn-icon { padding:6px 8px; }
    .btn:disabled { opacity:.5;cursor:not-allowed; }
    .page-loader { display:flex;align-items:center;gap:12px;color:var(--text-muted);padding:40px 0; }
    .spinner { width:20px;height:20px;border:2px solid var(--bg-border);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite; }
    @keyframes spin{to{transform:rotate(360deg);}}
    .fade-in{animation:fadeIn .4s ease;}
    .stagger>*{animation:slideUp .35s ease both;}
    .stagger>*:nth-child(1){animation-delay:.05s}.stagger>*:nth-child(2){animation-delay:.1s}.stagger>*:nth-child(3){animation-delay:.15s}.stagger>*:nth-child(4){animation-delay:.2s}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes slideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  `]
})
export class GoalsComponent implements OnInit {
  goals: any[] = [];
  loading = true;
  showModal = false;
  showDeposit = false;
  editing: any = null;
  depositGoal: any = null;
  depositAmount = 0;
  saving = false;
  modalError = '';
  form!: FormGroup;

  constructor(public i18n: I18nService, private finance: FinanceService, private fb: FormBuilder) {}
  ngOnInit() { this.load(); }

  get completed()   { return this.goals.filter(g => +g.progress_pct >= 100).length; }
  get totalSaved()  { return this.goals.reduce((s, g) => s + +g.saved_amount, 0); }
  get totalTarget() { return this.goals.reduce((s, g) => s + +g.target_amount, 0); }

  load() {
    this.loading = true;
    this.finance.getGoals().subscribe({
      next: g => { this.goals = g; this.loading = false; },
      error: () => this.loading = false
    });
  }

  openModal(g?: any) {
    this.editing = g ?? null; this.modalError = '';
    this.form = this.fb.group({
      title:         [g?.title ?? '', Validators.required],
      description:   [g?.description ?? ''],
      target_amount: [g?.target_amount ?? '', [Validators.required, Validators.min(1)]],
      saved_amount:  [g?.saved_amount ?? 0, Validators.min(0)],
      deadline:      [g?.deadline ?? ''],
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
    const val = { ...this.form.value, target_amount: Number(this.form.value.target_amount), saved_amount: Number(this.form.value.saved_amount) };
    const call = this.editing
      ? this.finance.updateGoal(this.editing.id, val)
      : this.finance.createGoal(val);
    call.subscribe({
      next: () => { this.saving = false; this.showModal = false; this.load(); },
      error: err => { this.saving = false; this.modalError = err.error?.error ?? 'Erro ao guardar'; }
    });
  }

  openDeposit(g: any) { this.depositGoal = g; this.depositAmount = 0; this.showDeposit = true; }

  doDeposit() {
    if (!this.depositAmount || !this.depositGoal) return;
    this.saving = true;
    this.finance.depositGoal(this.depositGoal.id, this.depositAmount).subscribe({
      next: () => { this.saving = false; this.showDeposit = false; this.load(); },
      error: () => this.saving = false
    });
  }

  remove(g: any) {
    if (!confirm(`${this.i18n.t('delete')} "${g.title}"?`)) return;
    this.finance.deleteGoal(g.id).subscribe(() => this.load());
  }

  pColor(pct: number): string {
    if (pct >= 100) return 'var(--success)';
    if (pct >= 60)  return 'var(--accent)';
    if (pct >= 30)  return 'var(--warning)';
    return 'var(--danger)';
  }

  fmt(v: number) { return Number(v).toLocaleString('pt-AO', { minimumFractionDigits:0, maximumFractionDigits:0 }); }
}
