import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="reset-page">
      <div class="reset-card slide-up">
        <div class="icon-wrap">🔑</div>
        <h2>Nova password</h2>
        <p *ngIf="!success && !tokenError">Cria uma nova password para a tua conta.</p>

        <div class="alert alert-danger" *ngIf="tokenError">
          ⚠ Link inválido ou expirado.<br>
          <a routerLink="/auth/recover" class="link">Solicitar novo link</a>
        </div>

        <div class="success-box" *ngIf="success">
          <div>✅ Password alterada com sucesso!</div>
          <a routerLink="/auth/login" class="btn btn-primary btn-full" style="margin-top:20px">Fazer login</a>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" *ngIf="!success && !tokenError">
          <div class="form-group">
            <label class="form-label">Nova password</label>
            <div class="input-password">
              <input class="form-control" [type]="showPwd ? 'text' : 'password'" formControlName="password" placeholder="Mínimo 6 caracteres">
              <button type="button" class="eye-btn" (click)="showPwd = !showPwd">{{showPwd ? '🙈' : '👁'}}</button>
            </div>
            <span class="form-error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">Mínimo 6 caracteres</span>
          </div>
          <div class="form-group">
            <label class="form-label">Confirmar password</label>
            <input class="form-control" type="password" formControlName="confirm" placeholder="Repetir password">
            <span class="form-error" *ngIf="form.get('confirm')?.touched && form.hasError('mismatch')">Passwords não coincidem</span>
          </div>
          <div class="alert alert-danger" *ngIf="errorMsg">⚠ {{errorMsg}}</div>
          <button class="btn btn-primary btn-full btn-lg" [disabled]="loading">
            <span class="spinner" *ngIf="loading"></span>
            <span *ngIf="!loading">Redefinir password</span>
          </button>
        </form>

        <div class="footer-link" *ngIf="!success">
          <a routerLink="/auth/login">← Voltar ao login</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reset-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-base); padding: 24px; }
    .reset-card { background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: var(--radius-xl); padding: 48px 40px; width: 100%; max-width: 420px; text-align: center; }
    .icon-wrap { font-size: 3rem; margin-bottom: 20px; }
    h2 { margin-bottom: 12px; }
    p { color: var(--text-muted); font-size: 0.9rem; margin-bottom: 32px; }
    .form-group { margin-bottom: 20px; text-align: left; }
    .form-label { display: block; font-size: 0.8rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.06em; }
    .form-control { width: 100%; padding: 12px 16px; background: var(--bg-elevated); border: 1px solid var(--bg-border); border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-body); font-size: 0.95rem; outline: none; box-sizing: border-box; }
    .form-control:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-subtle); }
    .form-error { font-size: 0.76rem; color: var(--danger); margin-top: 4px; display: block; }
    .input-password { position: relative; }
    .eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6; }
    .alert { padding: 12px 16px; border-radius: var(--radius-md); font-size: 0.875rem; margin-bottom: 20px; text-align: left; }
    .alert-danger { background: var(--danger-bg); color: var(--danger); border: 1px solid rgba(248,113,113,0.2); }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 20px; border-radius: var(--radius-md); font-family: var(--font-body); font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s ease; text-decoration: none; }
    .btn-primary { background: var(--accent); color: #000; }
    .btn-primary:hover:not(:disabled) { opacity: 0.9; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-full { width: 100%; }
    .btn-lg { padding: 14px 28px; font-size: 1rem; border-radius: var(--radius-lg); }
    .spinner { width: 18px; height: 18px; border: 2px solid rgba(0,0,0,0.2); border-top-color: #000; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .success-box { background: var(--success-bg); color: var(--success); padding: 20px; border-radius: var(--radius-md); font-weight: 600; }
    .footer-link { margin-top: 24px; }
    .footer-link a { color: var(--text-muted); font-size: 0.875rem; text-decoration: none; }
    .link { color: var(--accent); }
  `]
})
export class ResetPasswordComponent implements OnInit {
  form: FormGroup;
  loading = false;
  errorMsg = '';
  success = false;
  tokenError = false;
  showPwd = false;
  private token = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private route: ActivatedRoute) {
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm:  ['', Validators.required],
    }, { validators: this.passwordMatch });
  }

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    if (!this.token) this.tokenError = true;
  }

  passwordMatch(g: AbstractControl) {
    return g.get('password')?.value === g.get('confirm')?.value ? null : { mismatch: true };
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.errorMsg = '';
    this.auth.resetPassword(this.token, this.form.value.password).subscribe({
      next: () => { this.loading = false; this.success = true; },
      error: (err: any) => {
        this.loading = false;
        this.errorMsg = err.error?.error ?? 'Erro ao redefinir password.';
        if (this.errorMsg.includes('inválido') || this.errorMsg.includes('expirado')) {
          this.tokenError = true;
        }
      }
    });
  }
}
