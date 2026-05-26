import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-recover',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="recover-page">
      <div class="recover-card slide-up">
        <a routerLink="/auth/login" class="back-link">← Voltar ao login</a>
        <div class="icon-wrap">🔐</div>
        <h2>Recuperar password</h2>
        <p>Introduz o teu email. Receberás um link para redefinir a tua password.</p>

        <!-- Passo 1: introduzir email -->
        <ng-container *ngIf="step === 1">
          <form [formGroup]="emailForm" (ngSubmit)="onSubmitEmail()">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-control" type="email" formControlName="email" placeholder="exemplo@email.com" autocomplete="email">
              <span class="form-error" *ngIf="emailForm.get('email')?.invalid && emailForm.get('email')?.touched">Email inválido</span>
            </div>
            <div class="alert alert-danger" *ngIf="errorMsg">⚠ {{errorMsg}}</div>
            <button class="btn btn-primary btn-full btn-lg" [disabled]="loading">
              <span class="spinner" *ngIf="loading"></span>
              <span *ngIf="!loading">Enviar instruções</span>
            </button>
          </form>
        </ng-container>

        <!-- Passo 2: introduzir o token e nova password -->
        <ng-container *ngIf="step === 2">
          <div class="alert alert-success">
            ✓ Email enviado (se existir). Podes também usar o token abaixo directamente.
          </div>

          <!-- Token de desenvolvimento (visível apenas em dev) -->
          <div class="dev-token-box" *ngIf="devToken">
            <div class="dev-token-label">🔧 Token de recuperação (apenas em desenvolvimento):</div>
            <div class="dev-token-value" (click)="useDevToken()">{{devToken}}</div>
            <button class="btn btn-sm btn-secondary" (click)="useDevToken()">Usar este token</button>
          </div>

          <form [formGroup]="resetForm" (ngSubmit)="onSubmitReset()">
            <div class="form-group">
              <label class="form-label">Token de recuperação</label>
              <input class="form-control" type="text" formControlName="token" placeholder="Cola aqui o token recebido">
              <span class="form-error" *ngIf="resetForm.get('token')?.invalid && resetForm.get('token')?.touched">Token obrigatório</span>
            </div>
            <div class="form-group">
              <label class="form-label">Nova password</label>
              <div class="input-password">
                <input class="form-control" [type]="showPwd ? 'text' : 'password'" formControlName="password" placeholder="Mínimo 6 caracteres">
                <button type="button" class="eye-btn" (click)="showPwd = !showPwd">{{showPwd ? '🙈' : '👁'}}</button>
              </div>
              <span class="form-error" *ngIf="resetForm.get('password')?.invalid && resetForm.get('password')?.touched">Mínimo 6 caracteres</span>
            </div>
            <div class="form-group">
              <label class="form-label">Confirmar password</label>
              <input class="form-control" type="password" formControlName="confirm" placeholder="Repetir password">
              <span class="form-error" *ngIf="resetForm.get('confirm')?.touched && resetForm.hasError('mismatch')">Passwords não coincidem</span>
            </div>
            <div class="alert alert-danger" *ngIf="errorMsg">⚠ {{errorMsg}}</div>
            <button class="btn btn-primary btn-full btn-lg" [disabled]="loading">
              <span class="spinner" *ngIf="loading"></span>
              <span *ngIf="!loading">Redefinir password</span>
            </button>
          </form>

          <div class="try-again">
            <button class="btn-link" (click)="step=1; errorMsg=''">← Tentar com outro email</button>
          </div>
        </ng-container>

        <!-- Passo 3: sucesso -->
        <ng-container *ngIf="step === 3">
          <div class="success-box">
            <div class="success-icon">✅</div>
            <h3>Password redefinida!</h3>
            <p>A tua password foi alterada com sucesso.</p>
            <a routerLink="/auth/login" class="btn btn-primary btn-full">Fazer login</a>
          </div>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .recover-page {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: var(--bg-base); padding: 24px;
    }
    .recover-card {
      background: var(--bg-surface); border: 1px solid var(--bg-border);
      border-radius: var(--radius-xl); padding: 48px 40px;
      width: 100%; max-width: 460px;
    }
    .back-link {
      display: inline-block; margin-bottom: 28px; font-size: 0.875rem;
      color: var(--text-muted); text-decoration: none;
      &:hover { color: var(--accent); }
    }
    .icon-wrap { font-size: 3rem; margin-bottom: 20px; text-align: center; }
    h2 { margin-bottom: 12px; text-align: center; }
    p { color: var(--text-muted); font-size: 0.9rem; margin-bottom: 32px; text-align: center; }

    .form-group { margin-bottom: 20px; }
    .form-label { display: block; font-size: 0.8rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; letter-spacing: 0.06em; text-transform: uppercase; }
    .form-control { width: 100%; padding: 12px 16px; background: var(--bg-elevated); border: 1px solid var(--bg-border); border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-body); font-size: 0.95rem; outline: none; box-sizing: border-box; &:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-subtle); } }
    .form-error { font-size: 0.76rem; color: var(--danger); margin-top: 4px; display: block; }

    .input-password { position: relative; }
    .eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6; &:hover { opacity: 1; } }

    .alert { padding: 12px 16px; border-radius: var(--radius-md); font-size: 0.875rem; margin-bottom: 20px; }
    .alert-success { background: var(--success-bg); color: var(--success); border: 1px solid rgba(52,211,153,0.2); }
    .alert-danger { background: var(--danger-bg); color: var(--danger); border: 1px solid rgba(248,113,113,0.2); }

    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 20px; border-radius: var(--radius-md); font-family: var(--font-body); font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s ease; }
    .btn-primary { background: var(--accent); color: #000; &:hover:not(:disabled) { opacity: 0.9; } &:disabled { opacity: 0.5; cursor: not-allowed; } }
    .btn-secondary { background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--bg-border); }
    .btn-full { width: 100%; }
    .btn-lg { padding: 14px 28px; font-size: 1rem; border-radius: var(--radius-lg); }
    .btn-sm { padding: 6px 14px; font-size: 0.8rem; }

    .spinner { width: 18px; height: 18px; border: 2px solid rgba(0,0,0,0.2); border-top-color: #000; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .dev-token-box {
      background: var(--bg-elevated); border: 1px dashed var(--accent);
      border-radius: var(--radius-md); padding: 14px; margin-bottom: 20px;
    }
    .dev-token-label { font-size: 0.75rem; color: var(--accent); margin-bottom: 8px; font-weight: 600; }
    .dev-token-value {
      font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-secondary);
      word-break: break-all; margin-bottom: 10px; cursor: pointer;
      padding: 8px; background: var(--bg-base); border-radius: var(--radius-sm);
      &:hover { color: var(--text-primary); }
    }

    .success-box { text-align: center; }
    .success-icon { font-size: 3rem; margin-bottom: 16px; }
    h3 { margin-bottom: 8px; }

    .try-again { text-align: center; margin-top: 16px; }
    .btn-link { background: none; border: none; color: var(--accent); cursor: pointer; font-size: 0.875rem; &:hover { text-decoration: underline; } }
  `]
})
export class RecoverComponent {
  step = 1;
  loading = false;
  errorMsg = '';
  showPwd = false;
  devToken = '';

  emailForm: FormGroup;
  resetForm: FormGroup;

  constructor(private fb: FormBuilder, private auth: AuthService) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.resetForm = this.fb.group({
      token:    ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm:  ['', Validators.required],
    }, { validators: this.passwordMatch });
  }

  passwordMatch(g: any) {
    return g.get('password')?.value === g.get('confirm')?.value ? null : { mismatch: true };
  }

  onSubmitEmail() {
    if (this.emailForm.invalid) { this.emailForm.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    this.auth.recover(this.emailForm.value.email).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.step = 2;
        // Mostrar token de dev se disponível (backend em modo desenvolvimento)
        if (res?.reset_token) {
          this.devToken = res.reset_token;
          this.resetForm.patchValue({ token: res.reset_token });
        }
      },
      error: () => {
        this.loading = false;
        this.step = 2; // Avança sempre para não revelar se o email existe
      }
    });
  }

  useDevToken() {
    this.resetForm.patchValue({ token: this.devToken });
  }

  onSubmitReset() {
    if (this.resetForm.invalid) { this.resetForm.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    const { token, password } = this.resetForm.value;
    this.auth.resetPassword(token, password).subscribe({
      next: () => { this.loading = false; this.step = 3; },
      error: (err: any) => {
        this.loading = false;
        this.errorMsg = err.error?.error ?? 'Erro ao redefinir password. Tenta de novo.';
      }
    });
  }
}
