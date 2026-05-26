import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-left">
        <div class="brand">
          <div class="brand-icon">₿</div>
          <span class="brand-name">Finanças<span class="accent">Pro</span></span>
        </div>
        <div class="hero-text">
          <h1>Controla o teu<br><em>futuro financeiro</em></h1>
          <p>Gere receitas, despesas e metas de poupança num só lugar. Simples, elegante e poderoso.</p>
        </div>
        <div class="features">
          <div class="feature" *ngFor="let f of features">
            <span class="feature-icon">{{f.icon}}</span>
            <span>{{f.label}}</span>
          </div>
        </div>
        <div class="decorative-circles">
          <div class="circle c1"></div>
          <div class="circle c2"></div>
          <div class="circle c3"></div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-card slide-up">
          <div class="auth-header">
            <h2>Bem-vindo de volta</h2>
            <p>Entra na tua conta para continuar</p>
          </div>

          <div class="alert alert-danger" *ngIf="errorMsg">
            <span>⚠</span> {{errorMsg}}
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-control" type="email" formControlName="email" placeholder="exemplo@email.com" autocomplete="email">
              <span class="form-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">Email inválido</span>
            </div>

            <div class="form-group">
              <div class="flex-between">
                <label class="form-label">Password</label>
                <a routerLink="/auth/recover" class="forgot-link">Esqueceste?</a>
              </div>
              <div class="input-password">
                <input class="form-control" [type]="showPwd ? 'text' : 'password'" formControlName="password" placeholder="••••••••" autocomplete="current-password">
                <button type="button" class="eye-btn" (click)="showPwd = !showPwd">
                  {{showPwd ? '🙈' : '👁'}}
                </button>
              </div>
              <span class="form-error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">Password obrigatória</span>
            </div>

            <button class="btn btn-primary btn-full btn-lg" type="submit" [disabled]="loading">
              <span class="spinner" *ngIf="loading"></span>
              <span *ngIf="!loading">Entrar</span>
            </button>
          </form>

          <div class="auth-footer">
            <p>Não tens conta? <a routerLink="/auth/register">Criar conta</a></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      display: flex; min-height: 100vh;
    }

    /* ── Lado esquerdo ── */
    .auth-left {
      flex: 1;
      background: linear-gradient(135deg, #0d0d0f 0%, #13131a 50%, #1a1508 100%);
      padding: 48px;
      display: flex; flex-direction: column;
      position: relative; overflow: hidden;
      @media (max-width: 900px) { display: none; }
    }

    .brand {
      display: flex; align-items: center; gap: 12px;
      margin-bottom: auto;
    }
    .brand-icon {
      width: 44px; height: 44px;
      background: var(--accent);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.2rem; color: #000; font-weight: 700;
    }
    .brand-name {
      font-family: var(--font-display);
      font-size: 1.4rem; color: var(--text-primary); font-weight: 600;
    }
    .accent { color: var(--accent); }

    .hero-text {
      margin-bottom: 40px;
      h1 {
        font-size: 3rem; color: var(--text-primary); margin-bottom: 16px;
        em { color: var(--accent); font-style: italic; }
      }
      p { font-size: 1.05rem; color: var(--text-secondary); max-width: 420px; }
    }

    .features {
      display: flex; flex-direction: column; gap: 16px; margin-bottom: 60px;
    }
    .feature {
      display: flex; align-items: center; gap: 12px;
      color: var(--text-secondary); font-size: 0.95rem;
      .feature-icon { font-size: 1.2rem; }
    }

    .decorative-circles {
      position: absolute; bottom: -100px; right: -100px;
      pointer-events: none;
    }
    .circle {
      position: absolute; border-radius: 50%;
      border: 1px solid rgba(232, 168, 56, 0.15);
      &.c1 { width: 400px; height: 400px; top: 0; left: 0; }
      &.c2 { width: 280px; height: 280px; top: 60px; left: 60px; }
      &.c3 { width: 160px; height: 160px; top: 120px; left: 120px;
              background: rgba(232,168,56,0.04); }
    }

    /* ── Lado direito ── */
    .auth-right {
      width: 480px;
      background: var(--bg-surface);
      display: flex; align-items: center; justify-content: center;
      padding: 48px 40px;
      @media (max-width: 900px) { width: 100%; padding: 32px 24px; }
    }

    .auth-card { width: 100%; max-width: 380px; }

    .auth-header {
      margin-bottom: 36px;
      h2 { font-size: 1.8rem; margin-bottom: 8px; }
      p  { color: var(--text-muted); font-size: 0.9rem; }
    }

    .forgot-link {
      font-size: 0.78rem; color: var(--text-muted);
      &:hover { color: var(--accent); }
    }

    .input-password { position: relative; }
    .eye-btn {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6;
      &:hover { opacity: 1; }
    }

    .auth-footer {
      margin-top: 28px; text-align: center;
      p { font-size: 0.88rem; color: var(--text-muted); }
      a { color: var(--accent); font-weight: 500; }
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';
  showPwd = false;

  features = [
    { icon: '📊', label: 'Gráficos e relatórios detalhados' },
    { icon: '🎯', label: 'Metas de poupança com progresso visual' },
    { icon: '🌙', label: 'Modo claro e escuro' },
    { icon: '📤', label: 'Exportação em CSV' },
  ];

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.errorMsg = '';
    this.auth.login(this.form.value.email, this.form.value.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => { this.errorMsg = err.error?.error ?? 'Erro ao entrar'; this.loading = false; },
    });
  }
}
