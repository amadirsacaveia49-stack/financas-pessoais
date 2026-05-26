import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';
import { I18nService } from '../../core/services/theme.service';

const ICONS = ['🍽','🚗','🏠','❤️','🎮','📚','✈️','💰','💼','🎵','🛒','💊','⚽','🐾','🔧','🎁','☕','📱','🌿','🎓'];
const COLORS = ['#ef4444','#f97316','#f59e0b','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899','#10b981','#6366f1','#14b8a6','#e11d48'];

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <div class="page-title">
          <h2>{{i18n.t('categories')}}</h2>
          <p>Organiza as tuas transacções por categoria</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">＋ Nova categoria</button>
      </div>

      <div class="cats-layout">
        <!-- Receitas -->
        <div class="cat-section slide-up">
          <div class="section-header income-header">
            <span>↑ Receitas</span>
            <span class="badge badge-income">{{incomeList.length}}</span>
          </div>
          <div class="cats-grid stagger">
            <div class="cat-card slide-up" *ngFor="let c of incomeList">
              <div class="cat-icon" [style.background]="c.color + '22'" [style.color]="c.color">{{c.icon}}</div>
              <div class="cat-name">{{c.name}}</div>
              <div class="cat-actions">
                <button class="btn btn-ghost btn-icon btn-sm" (click)="openModal(c)">✏️</button>
                <button class="btn btn-danger btn-icon btn-sm" (click)="remove(c)">🗑</button>
              </div>
            </div>
            <div class="cat-card cat-add" (click)="openModal(null, 'income')">
              <div class="cat-icon add-icon">＋</div>
              <div class="cat-name text-muted">Adicionar</div>
            </div>
          </div>
        </div>

        <!-- Despesas -->
        <div class="cat-section slide-up">
          <div class="section-header expense-header">
            <span>↓ Despesas</span>
            <span class="badge badge-expense">{{expenseList.length}}</span>
          </div>
          <div class="cats-grid stagger">
            <div class="cat-card slide-up" *ngFor="let c of expenseList">
              <div class="cat-icon" [style.background]="c.color + '22'" [style.color]="c.color">{{c.icon}}</div>
              <div class="cat-name">{{c.name}}</div>
              <div class="cat-actions">
                <button class="btn btn-ghost btn-icon btn-sm" (click)="openModal(c)">✏️</button>
                <button class="btn btn-danger btn-icon btn-sm" (click)="remove(c)">🗑</button>
              </div>
            </div>
            <div class="cat-card cat-add" (click)="openModal(null, 'expense')">
              <div class="cat-icon add-icon">＋</div>
              <div class="cat-name text-muted">Adicionar</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal($event)">
      <div class="modal slide-up" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{editing ? 'Editar' : 'Nova'}} categoria</h3>
          <button class="btn btn-ghost btn-icon" (click)="closeModal()">✕</button>
        </div>
        <div class="alert alert-danger" *ngIf="modalError">{{modalError}}</div>

        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-group">
            <label class="form-label">Nome</label>
            <input class="form-control" type="text" formControlName="name" placeholder="Ex: Alimentação">
            <span class="form-error" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">Nome obrigatório</span>
          </div>

          <div class="form-group">
            <label class="form-label">Tipo</label>
            <div class="type-toggle">
              <button type="button" class="toggle-btn" [class.active-income]="form.get('type')?.value==='income'" (click)="form.get('type')?.setValue('income')">↑ Receita</button>
              <button type="button" class="toggle-btn" [class.active-expense]="form.get('type')?.value==='expense'" (click)="form.get('type')?.setValue('expense')">↓ Despesa</button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Ícone</label>
            <div class="icon-picker">
              <button type="button" class="icon-opt" *ngFor="let ic of icons"
                [class.selected]="form.get('icon')?.value === ic"
                (click)="form.get('icon')?.setValue(ic)">{{ic}}</button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Cor</label>
            <div class="color-picker">
              <button type="button" class="color-opt" *ngFor="let col of colors"
                [class.selected]="form.get('color')?.value === col"
                [style.background]="col"
                (click)="form.get('color')?.setValue(col)"></button>
            </div>
          </div>

          <!-- Preview -->
          <div class="preview-wrap">
            <div class="cat-card" style="width:120px;margin:0 auto 24px">
              <div class="cat-icon" [style.background]="form.get('color')?.value + '22'" [style.color]="form.get('color')?.value">
                {{form.get('icon')?.value}}
              </div>
              <div class="cat-name">{{form.get('name')?.value || 'Preview'}}</div>
            </div>
          </div>

          <div style="display:flex;gap:12px">
            <button type="button" class="btn btn-secondary flex-1" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary flex-1" [disabled]="saving">
              <span class="spinner" *ngIf="saving"></span>
              <span *ngIf="!saving">Guardar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .cats-layout { display: flex; flex-direction: column; gap: 32px; }
    .section-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 20px; border-radius: var(--radius-md) var(--radius-md) 0 0;
      font-weight: 600; font-size: 0.95rem;
      &.income-header  { background: var(--success-bg); color: var(--success); }
      &.expense-header { background: var(--danger-bg);  color: var(--danger);  }
    }
    .cat-section { border: 1px solid var(--bg-border); border-radius: var(--radius-lg); overflow: hidden; }
    .cats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; padding: 20px; background: var(--bg-surface); }

    .cat-card {
      background: var(--bg-elevated); border: 1px solid var(--bg-border);
      border-radius: var(--radius-md); padding: 20px 12px 14px;
      display: flex; flex-direction: column; align-items: center; gap: 10px;
      transition: var(--transition); position: relative;
      cursor: default;
      &:hover { border-color: rgba(232,168,56,0.3); transform: translateY(-2px); box-shadow: var(--shadow-sm); }
      &:hover .cat-actions { opacity: 1; }
    }
    .cat-icon { width: 52px; height: 52px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .cat-name { font-size: 0.82rem; font-weight: 500; color: var(--text-primary); text-align: center; word-break: break-word; }
    .cat-actions { position: absolute; top: 6px; right: 6px; display: flex; gap: 2px; opacity: 0; transition: var(--transition); }

    .cat-add { cursor: pointer; border-style: dashed; opacity: 0.6; &:hover { opacity: 1; border-color: var(--accent); } }
    .add-icon { background: var(--accent-subtle); color: var(--accent); font-size: 1.3rem; }

    .icon-picker { display: flex; flex-wrap: wrap; gap: 8px; }
    .icon-opt { width: 40px; height: 40px; border-radius: var(--radius-sm); background: var(--bg-elevated); border: 2px solid transparent; cursor: pointer; font-size: 1.2rem; display: flex; align-items: center; justify-content: center; transition: var(--transition); &:hover, &.selected { border-color: var(--accent); background: var(--accent-subtle); } }

    .color-picker { display: flex; flex-wrap: wrap; gap: 8px; }
    .color-opt { width: 28px; height: 28px; border-radius: 50%; border: 3px solid transparent; cursor: pointer; transition: var(--transition); &.selected { border-color: var(--text-primary); transform: scale(1.2); } }

    .preview-wrap { background: var(--bg-elevated); border-radius: var(--radius-md); padding: 20px; }

    .type-toggle { display: flex; border: 1px solid var(--bg-border); border-radius: var(--radius-md); overflow: hidden; }
    .toggle-btn { flex: 1; padding: 10px; background: var(--bg-elevated); border: none; color: var(--text-secondary); cursor: pointer; font-family: var(--font-body); font-weight: 500; transition: var(--transition); &.active-income { background: var(--success-bg); color: var(--success); } &.active-expense { background: var(--danger-bg); color: var(--danger); } }
    .flex-1 { flex: 1; justify-content: center; }
  `]
})
export class CategoriesComponent implements OnInit {
  categories: any[] = [];
  icons = ICONS;
  colors = COLORS;
  showModal = false;
  editing: any = null;
  saving = false;
  modalError = '';
  form!: FormGroup;

  constructor(private finance: FinanceService, public i18n: I18nService, private fb: FormBuilder) {}
  ngOnInit() { this.load(); }

  get incomeList()  { return this.categories.filter(c => c.type === 'income'); }
  get expenseList() { return this.categories.filter(c => c.type === 'expense'); }

  load() { this.finance.getCategories().subscribe(c => this.categories = c); }

  openModal(c?: any, defaultType?: string) {
    this.editing = c ?? null;
    this.modalError = '';
    this.form = this.fb.group({
      name:  [c?.name  ?? '', Validators.required],
      type:  [c?.type  ?? defaultType ?? 'expense'],
      icon:  [c?.icon  ?? '🏷'],
      color: [c?.color ?? '#6b7280'],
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
    const call = this.editing
      ? this.finance.updateCategory(this.editing.id, this.form.value)
      : this.finance.createCategory(this.form.value);
    call.subscribe({
      next: () => { this.saving = false; this.showModal = false; this.load(); },
      error: err => { this.saving = false; this.modalError = err.error?.error ?? 'Erro ao guardar'; }
    });
  }

  remove(c: any) {
    if (!confirm(`Eliminar categoria "${c.name}"?`)) return;
    this.finance.deleteCategory(c.id).subscribe({
      next: () => this.load(),
      error: err => alert(err.error?.error ?? 'Erro ao eliminar')
    });
  }
}
