import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService, I18nService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, ReactiveFormsModule],
  template: `
    <div class="sidebar-overlay" [class.active]="sidebarOpen" (click)="sidebarOpen=false"></div>

    <div class="app-layout">
      <aside class="sidebar" [class.open]="sidebarOpen">
        <div class="sidebar-header">
          <div class="brand">
            <div class="brand-icon">₿</div>
            <span class="brand-name">Finanças<span>Pro</span></span>
          </div>
          <button class="mobile-close" (click)="sidebarOpen=false">✕</button>
        </div>

        <div class="user-card" (click)="openChangePwd()" title="Clica para trocar a password">
          <div class="user-avatar">{{initials}}</div>
          <div class="user-info">
            <strong>{{user?.name}}</strong>
            <small>{{user?.email}}</small>
          </div>
          <span class="pwd-hint">🔒</span>
        </div>

        <nav class="sidebar-nav">
          <span class="nav-section">{{i18n.t('dashboard')}}</span>
          <a class="nav-item" routerLink="/dashboard" routerLinkActive="active" (click)="sidebarOpen=false">
            <span class="nav-icon">📊</span> {{i18n.t('dashboard')}}
          </a>

          <span class="nav-section">{{i18n.t('transactions')}}</span>
          <a class="nav-item" routerLink="/transactions" routerLinkActive="active" (click)="sidebarOpen=false">
            <span class="nav-icon">💸</span> {{i18n.t('transactions')}}
          </a>
          <a class="nav-item" routerLink="/categories" routerLinkActive="active" (click)="sidebarOpen=false">
            <span class="nav-icon">🏷</span> {{i18n.t('categories')}}
          </a>

          <span class="nav-section">{{i18n.t('goals')}}</span>
          <a class="nav-item" routerLink="/goals" routerLinkActive="active" (click)="sidebarOpen=false">
            <span class="nav-icon">🎯</span> {{i18n.t('goals')}}
          </a>
          <a class="nav-item" routerLink="/budgets" routerLinkActive="active" (click)="sidebarOpen=false">
            <span class="nav-icon">💰</span> {{i18n.t('budgets')}}
          </a>

          <ng-container *ngIf="auth.isAdmin">
            <span class="nav-section">Admin</span>
            <a class="nav-item nav-admin" routerLink="/admin" routerLinkActive="active" (click)="sidebarOpen=false">
              <span class="nav-icon">⚙️</span> {{i18n.t('admin')}}
            </a>
          </ng-container>
        </nav>

        <div class="sidebar-footer">
          <div class="controls">
            <button class="control-btn" (click)="theme.toggle()" title="Tema">
              {{theme.current === 'dark' ? '☀️' : '🌙'}}
            </button>
            <button class="control-btn" (click)="toggleLang()" title="Idioma">
              {{i18n.current === 'pt' ? '🇦🇴 PT' : '🇬🇧 EN'}}
            </button>
            <button class="control-btn" (click)="openChangePwd()" title="Trocar password">
              🔒
            </button>
          </div>
          <button class="logout-btn" (click)="auth.logout()">
            <span>🚪</span> {{i18n.t('logout')}}
          </button>
        </div>
      </aside>

      <div class="main-content">
        <div class="topbar">
          <button class="hamburger" (click)="sidebarOpen=true">☰</button>
          <div class="brand">
            <div class="brand-icon small">₿</div>
            <span class="brand-name">Finanças<span>Pro</span></span>
          </div>
          <div class="topbar-right">
            <button class="control-btn-sm" (click)="theme.toggle()">{{theme.current === 'dark' ? '☀️' : '🌙'}}</button>
            <button class="control-btn-sm" (click)="toggleLang()">{{i18n.current === 'pt' ? '🇦🇴' : '🇬🇧'}}</button>
            <button class="control-btn-sm" (click)="openChangePwd()" title="Trocar password">🔒</button>
          </div>
        </div>
        <router-outlet />
      </div>
    </div>

    <!-- Modal trocar password -->
    <div class="modal-overlay" *ngIf="showPwdModal" (click)="closePwdModal($event)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>🔒 Trocar Password</h3>
          <button class="modal-close" (click)="closePwdModal()">✕</button>
        </div>
        <div class="modal-body">
          <div class="alert alert-success" *ngIf="pwdSuccess">✅ Password alterada com sucesso!</div>
          <div class="alert alert-danger" *ngIf="pwdError">⚠ {{pwdError}}</div>

          <form [formGroup]="pwdForm" (ngSubmit)="submitChangePwd()" *ngIf="!pwdSuccess">
            <div class="form-group">
              <label class="form-label">Password actual</label>
              <div class="input-password">
                <input class="form-control" [type]="showCurrent ? 'text' : 'password'" formControlName="current_password" placeholder="A tua password actual">
                <button type="button" class="eye-btn" (click)="showCurrent = !showCurrent">{{showCurrent ? '🙈' : '👁'}}</button>
              </div>
              <span class="form-error" *ngIf="pwdForm.get('current_password')?.invalid && pwdForm.get('current_password')?.touched">Obrigatório</span>
            </div>
            <div class="form-group">
              <label class="form-label">Nova password</label>
              <div class="input-password">
                <input class="form-control" [type]="showNew ? 'text' : 'password'" formControlName="new_password" placeholder="Mínimo 6 caracteres">
                <button type="button" class="eye-btn" (click)="showNew = !showNew">{{showNew ? '🙈' : '👁'}}</button>
              </div>
              <span class="form-error" *ngIf="pwdForm.get('new_password')?.invalid && pwdForm.get('new_password')?.touched">Mínimo 6 caracteres</span>
            </div>
            <div class="form-group">
              <label class="form-label">Confirmar nova password</label>
              <input class="form-control" type="password" formControlName="confirm" placeholder="Repetir nova password">
              <span class="form-error" *ngIf="pwdForm.get('confirm')?.touched && pwdForm.hasError('mismatch')">Passwords não coincidem</span>
            </div>
          </form>
        </div>
        <div class="modal-footer" *ngIf="!pwdSuccess">
          <button class="btn btn-ghost" (click)="closePwdModal()">Cancelar</button>
          <button class="btn btn-primary" (click)="submitChangePwd()" [disabled]="pwdSaving">
            <span class="spinner-sm" *ngIf="pwdSaving"></span>
            {{pwdSaving ? 'A guardar...' : 'Guardar'}}
          </button>
        </div>
        <div class="modal-footer" *ngIf="pwdSuccess">
          <button class="btn btn-primary btn-full" (click)="closePwdModal()">Fechar</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .app-layout { display: flex; min-height: 100vh; }

    .sidebar {
      width: var(--sidebar-width); background: var(--bg-surface);
      border-right: 1px solid var(--bg-border);
      display: flex; flex-direction: column;
      position: fixed; top: 0; left: 0; bottom: 0; z-index: 200;
      transition: transform 0.3s ease;
    }
    @media (max-width: 768px) {
      .sidebar { transform: translateX(-100%); }
      .sidebar.open { transform: translateX(0); box-shadow: var(--shadow-lg); }
    }

    .sidebar-overlay {
      display: none; position: fixed; inset: 0;
      background: rgba(0,0,0,0.6); z-index: 199;
      opacity: 0; pointer-events: none; transition: opacity 0.3s;
    }
    @media (max-width: 768px) {
      .sidebar-overlay { display: block; }
      .sidebar-overlay.active { opacity: 1; pointer-events: all; }
    }

    .sidebar-header {
      padding: 20px 16px 16px;
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px solid var(--bg-border);
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-icon { width: 34px; height: 34px; background: var(--accent); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; color: #000; font-weight: 700; }
    .brand-icon.small { width: 28px; height: 28px; font-size: 0.8rem; }
    .brand-name { font-family: var(--font-display); font-size: 1.05rem; color: var(--text-primary); font-weight: 600; }
    .brand-name span { color: var(--accent); }
    .mobile-close { background: none; border: none; color: var(--text-muted); cursor: pointer; display: none; font-size: 1.1rem; }
    @media (max-width: 768px) { .mobile-close { display: block; } }

    .user-card {
      display: flex; align-items: center; gap: 10px;
      margin: 12px; padding: 12px;
      background: var(--bg-elevated); border: 1px solid var(--bg-border);
      border-radius: var(--radius-md); cursor: pointer; transition: var(--transition);
    }
    .user-card:hover { border-color: var(--accent); }
    .user-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--accent-dim), var(--accent)); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; color: #000; flex-shrink: 0; }
    .user-info { overflow: hidden; min-width: 0; flex: 1; }
    .user-info strong { display: block; font-size: 0.82rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-info small { font-size: 0.72rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
    .pwd-hint { font-size: 0.9rem; color: var(--text-muted); flex-shrink: 0; }

    .sidebar-nav { flex: 1; padding: 8px; overflow-y: auto; display: flex; flex-direction: column; }
    .nav-section { font-size: 0.65rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; padding: 12px 8px 4px; display: block; }
    .nav-item { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: var(--radius-md); color: var(--text-secondary); font-size: 0.875rem; font-weight: 500; transition: var(--transition); text-decoration: none; margin-bottom: 2px; }
    .nav-item:hover { background: var(--bg-hover); color: var(--text-primary); }
    .nav-item.active { background: var(--accent-subtle); color: var(--accent); border: 1px solid rgba(232,168,56,0.15); }
    .nav-admin.active { background: rgba(99,102,241,0.1); color: #818cf8; border-color: rgba(99,102,241,0.2); }
    .nav-icon { font-size: 1rem; }

    .sidebar-footer { padding: 12px; border-top: 1px solid var(--bg-border); }
    .controls { display: flex; gap: 8px; margin-bottom: 8px; }
    .control-btn { flex: 1; padding: 8px 6px; background: var(--bg-elevated); border: 1px solid var(--bg-border); border-radius: var(--radius-md); cursor: pointer; font-size: 0.8rem; color: var(--text-secondary); transition: var(--transition); font-family: var(--font-body); }
    .control-btn:hover { border-color: var(--accent); background: var(--accent-subtle); color: var(--text-primary); }
    .logout-btn { width: 100%; padding: 9px 12px; background: var(--danger-bg); border: 1px solid transparent; border-radius: var(--radius-md); color: var(--danger); cursor: pointer; font-size: 0.875rem; font-weight: 600; display: flex; align-items: center; gap: 8px; font-family: var(--font-body); transition: var(--transition); }
    .logout-btn:hover { border-color: var(--danger); }

    .topbar { display: none; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-surface); border-bottom: 1px solid var(--bg-border); position: sticky; top: 0; z-index: 100; margin: -24px -24px 24px; }
    @media (max-width: 768px) { .topbar { display: flex; margin: -20px -16px 20px; } }
    .hamburger { background: none; border: none; font-size: 1.3rem; color: var(--text-primary); cursor: pointer; }
    .topbar-right { margin-left: auto; display: flex; gap: 8px; }
    .control-btn-sm { padding: 6px 10px; background: var(--bg-elevated); border: 1px solid var(--bg-border); border-radius: var(--radius-md); cursor: pointer; font-size: 0.85rem; }

    .main-content { flex: 1; margin-left: var(--sidebar-width); padding: 32px; min-height: 100vh; }
    @media (max-width: 768px) { .main-content { margin-left: 0; padding: 20px 16px; } }

    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.75); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: var(--radius-lg); width: 100%; max-width: 440px; overflow: hidden; }
    .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 16px; }
    .modal-header h3 { margin: 0; font-family: var(--font-display); }
    .modal-close { background: none; border: none; font-size: 1.1rem; cursor: pointer; color: var(--text-muted); }
    .modal-body { padding: 0 24px 8px; }
    .modal-footer { display: flex; gap: 12px; justify-content: flex-end; padding: 16px 24px 24px; }
    .form-group { margin-bottom: 16px; }
    .form-label { display: block; font-size: 0.8rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.06em; }
    .form-control { width: 100%; padding: 10px 12px; background: var(--bg-elevated); border: 1px solid var(--bg-border); border-radius: var(--radius-md); color: var(--text-primary); font-size: 0.875rem; outline: none; box-sizing: border-box; font-family: var(--font-body); }
    .form-control:focus { border-color: var(--accent); }
    .form-error { font-size: 0.76rem; color: var(--danger); margin-top: 4px; display: block; }
    .input-password { position: relative; }
    .eye-btn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 0.9rem; opacity: 0.6; }
    .alert { padding: 10px 14px; border-radius: var(--radius-md); font-size: 0.875rem; margin-bottom: 16px; }
    .alert-success { background: var(--success-bg); color: var(--success); border: 1px solid rgba(52,211,153,0.2); }
    .alert-danger { background: var(--danger-bg); color: var(--danger); border: 1px solid rgba(248,113,113,0.2); }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 18px; border-radius: var(--radius-md); font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; transition: var(--transition); font-family: var(--font-body); }
    .btn-primary { background: var(--accent); color: #000; }
    .btn-primary:hover { opacity: 0.9; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-ghost { background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--bg-border); }
    .btn-full { width: 100%; justify-content: center; }
    .spinner-sm { width: 14px; height: 14px; border: 2px solid rgba(0,0,0,0.3); border-top-color: #000; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LayoutComponent {
  sidebarOpen = false;
  showPwdModal = false;
  pwdSuccess = false;
  pwdError = '';
  pwdSaving = false;
  showCurrent = false;
  showNew = false;
  pwdForm!: FormGroup;

  constructor(
    public auth: AuthService,
    public theme: ThemeService,
    public i18n: I18nService,
    private fb: FormBuilder
  ) {}

  get user() { return this.auth.currentUser; }
  get initials() {
    return this.user?.name?.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase() ?? 'U';
  }

  toggleLang() {
    this.i18n.setLang(this.i18n.current === 'pt' ? 'en' : 'pt');
  }

  openChangePwd() {
    this.pwdForm = this.fb.group({
      current_password: ['', Validators.required],
      new_password:     ['', [Validators.required, Validators.minLength(6)]],
      confirm:          ['', Validators.required],
    }, { validators: this.pwdMatch });
    this.pwdSuccess = false;
    this.pwdError = '';
    this.showPwdModal = true;
  }

  closePwdModal(e?: any) {
    if (e && e.target !== e.currentTarget) return;
    this.showPwdModal = false;
  }

  pwdMatch(g: AbstractControl) {
    return g.get('new_password')?.value === g.get('confirm')?.value ? null : { mismatch: true };
  }

  submitChangePwd() {
    if (this.pwdForm.invalid) { this.pwdForm.markAllAsTouched(); return; }
    this.pwdSaving = true; this.pwdError = '';
    this.auth.changePassword(this.pwdForm.value.current_password, this.pwdForm.value.new_password).subscribe({
      next: () => { this.pwdSaving = false; this.pwdSuccess = true; },
      error: (err: any) => {
        this.pwdSaving = false;
        this.pwdError = err.error?.error ?? 'Erro ao alterar password';
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEsc() { this.sidebarOpen = false; this.showPwdModal = false; }
}
