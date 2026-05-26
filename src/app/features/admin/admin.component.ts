import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="admin-root fade-in">

  <!-- ── Sidebar Admin ── -->
  <aside class="admin-sidebar" [class.open]="sidebarOpen">
    <div class="admin-sidebar-header">
      <div class="brand">
        <div class="brand-icon">⚙️</div>
        <span class="brand-name">Finanças<span>Admin</span></span>
      </div>
      <button class="mobile-close" (click)="sidebarOpen=false">✕</button>
    </div>

    <div class="admin-badge">
      <div class="admin-avatar">A</div>
      <div>
        <strong>{{auth.currentUser?.name}}</strong>
        <small>Administrador</small>
      </div>
    </div>

    <nav class="admin-nav">
      <button class="nav-item" [class.active]="tab==='dashboard'" (click)="tab='dashboard';sidebarOpen=false">
        <span>📊</span> Painel Geral
      </button>
      <button class="nav-item" [class.active]="tab==='users'" (click)="tab='users';sidebarOpen=false;loadUsers()">
        <span>👥</span> Utilizadores
      </button>
    </nav>

    <div class="admin-sidebar-footer">
      <button class="control-btn" (click)="theme.toggle()">{{theme.current==='dark'?'☀️':'🌙'}}</button>
      <button class="btn-logout" (click)="auth.logout()">🚪 Sair</button>
    </div>
  </aside>

  <!-- overlay mobile -->
  <div class="sidebar-overlay" [class.active]="sidebarOpen" (click)="sidebarOpen=false"></div>

  <!-- ── Main ── -->
  <div class="admin-main">

    <!-- Topbar mobile -->
    <div class="admin-topbar">
      <button class="hamburger" (click)="sidebarOpen=true">☰</button>
      <span class="brand-name-mobile">Finanças<span>Admin</span></span>
    </div>

    <!-- ═══════════════ TAB: PAINEL ═══════════════ -->
    <ng-container *ngIf="tab==='dashboard'">

      <div class="page-header">
        <div>
          <h2>Painel Geral</h2>
          <p>Visão global do sistema</p>
        </div>
      </div>

      <div class="page-loader" *ngIf="loadingStats">
        <div class="spinner"></div> A carregar estatísticas...
      </div>

      <ng-container *ngIf="!loadingStats && stats">

        <!-- Cards de topo -->
        <div class="stats-grid stagger">
          <div class="stat-card" style="--c: var(--accent)">
            <div class="stat-icon">👥</div>
            <div class="stat-label">Utilizadores activos</div>
            <div class="stat-value">{{stats.totals.active_users}}</div>
            <div class="stat-sub">de {{stats.totals.total_users}} registados</div>
          </div>
          <div class="stat-card" style="--c: var(--success)">
            <div class="stat-icon">💰</div>
            <div class="stat-label">Total receitas</div>
            <div class="stat-value">{{fmtKz(stats.totals.total_income)}}</div>
          </div>
          <div class="stat-card" style="--c: var(--danger)">
            <div class="stat-icon">💸</div>
            <div class="stat-label">Total despesas</div>
            <div class="stat-value">{{fmtKz(stats.totals.total_expense)}}</div>
          </div>
          <div class="stat-card" style="--c: #6366f1">
            <div class="stat-icon">🔄</div>
            <div class="stat-label">Transacções totais</div>
            <div class="stat-value">{{stats.totals.total_transactions}}</div>
          </div>
          <div class="stat-card" style="--c: #06b6d4">
            <div class="stat-icon">🎯</div>
            <div class="stat-label">Metas criadas</div>
            <div class="stat-value">{{stats.totals.total_goals}}</div>
          </div>
          <div class="stat-card" style="--c: #f59e0b">
            <div class="stat-icon">🆕</div>
            <div class="stat-label">Novos hoje</div>
            <div class="stat-value">{{stats.totals.new_users_today}}</div>
          </div>
        </div>

        <!-- Top utilizadores -->
        <div class="card mt-24">
          <div class="card-header">
            <h3>🏆 Top utilizadores por transacções</h3>
          </div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr><th>#</th><th>Nome</th><th>Email</th><th>Transacções</th><th>Receitas</th><th>Despesas</th><th>Estado</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let u of stats.topUsers; let i=index">
                  <td><span class="rank">{{i+1}}</span></td>
                  <td><strong>{{u.name}}</strong></td>
                  <td class="muted">{{u.email}}</td>
                  <td><span class="badge badge-blue">{{u.tx_count}}</span></td>
                  <td class="success">{{fmtKz(u.total_income)}}</td>
                  <td class="danger">{{fmtKz(u.total_expense)}}</td>
                  <td>
                    <span class="badge" [class.badge-green]="u.is_active" [class.badge-red]="!u.is_active">
                      {{u.is_active ? 'Activo' : 'Inactivo'}}
                    </span>
                  </td>
                </tr>
                <tr *ngIf="!stats.topUsers?.length">
                  <td colspan="7" class="empty">Sem dados</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Actividade recente -->
        <div class="card mt-24">
          <div class="card-header">
            <h3>📅 Actividade últimos 7 dias</h3>
          </div>
          <div class="activity-bars">
            <div class="activity-bar-wrap" *ngFor="let d of stats.recentActivity">
              <div class="bar-pair">
                <div class="bar income-bar" [style.height.px]="barH(d.income, stats.recentActivity, 'income')" title="Receita: {{fmtKz(d.income)}}"></div>
                <div class="bar expense-bar" [style.height.px]="barH(d.expense, stats.recentActivity, 'expense')" title="Despesa: {{fmtKz(d.expense)}}"></div>
              </div>
              <span class="bar-label">{{fmtDay(d.day)}}</span>
            </div>
            <div class="no-activity" *ngIf="!stats.recentActivity?.length">Sem actividade recente</div>
          </div>
          <div class="bar-legend">
            <span class="legend-dot income-dot"></span> Receitas
            <span class="legend-dot expense-dot" style="margin-left:16px"></span> Despesas
          </div>
        </div>

      </ng-container>
    </ng-container>

    <!-- ═══════════════ TAB: UTILIZADORES ═══════════════ -->
    <ng-container *ngIf="tab==='users'">

      <div class="page-header">
        <div><h2>Gestão de Utilizadores</h2><p>Gerir contas e permissões</p></div>
      </div>

      <!-- Filtros -->
      <div class="filters-bar">
        <input class="form-control" placeholder="🔍 Pesquisar nome ou email..." [(ngModel)]="userFilter.search" (input)="loadUsers()">
        <select class="form-control" [(ngModel)]="userFilter.role" (change)="loadUsers()">
          <option value="">Todos os papéis</option>
          <option value="user">Utilizador</option>
          <option value="admin">Admin</option>
        </select>
        <select class="form-control" [(ngModel)]="userFilter.active" (change)="loadUsers()">
          <option value="">Todos os estados</option>
          <option value="1">Activos</option>
          <option value="0">Inactivos</option>
        </select>
      </div>

      <div class="page-loader" *ngIf="loadingUsers">
        <div class="spinner"></div> A carregar utilizadores...
      </div>

      <div class="card" *ngIf="!loadingUsers">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>ID</th><th>Nome</th><th>Email</th><th>Papel</th>
                <th>Transacções</th><th>Metas</th><th>Estado</th><th>Registado</th><th>Acções</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let u of users" [class.row-inactive]="!u.is_active">
                <td class="muted">#{{u.id}}</td>
                <td><strong>{{u.name}}</strong></td>
                <td class="muted">{{u.email}}</td>
                <td>
                  <select class="role-select" [(ngModel)]="u.role" (change)="changeRole(u)">
                    <option value="user">Utilizador</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td><span class="badge badge-blue">{{u.tx_count}}</span></td>
                <td><span class="badge badge-purple">{{u.goal_count}}</span></td>
                <td>
                  <button class="toggle-btn" [class.active]="u.is_active" (click)="toggleActive(u)">
                    {{u.is_active ? '✅ Activo' : '🔴 Inactivo'}}
                  </button>
                </td>
                <td class="muted">{{fmtDateBr(u.created_at)}}</td>
                <td>
                  <button class="btn-icon danger" (click)="confirmDelete(u)" title="Eliminar">🗑</button>
                </td>
              </tr>
              <tr *ngIf="!users.length">
                <td colspan="9" class="empty">Nenhum utilizador encontrado</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="table-footer">{{users.length}} utilizador(es) encontrado(s)</div>
      </div>
    </ng-container>

  </div><!-- /admin-main -->

  <!-- ── Modal confirmação ── -->
  <div class="modal-overlay" *ngIf="deleteTarget" (click)="deleteTarget=null">
    <div class="modal" (click)="$event.stopPropagation()">
      <h3>⚠️ Eliminar utilizador</h3>
      <p>Tens a certeza que queres eliminar <strong>{{deleteTarget?.name}}</strong>?<br>
      Esta acção é irreversível e eliminará todos os seus dados.</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" (click)="deleteTarget=null">Cancelar</button>
        <button class="btn btn-danger" (click)="doDelete()">Eliminar</button>
      </div>
    </div>
  </div>

</div>
  `,
  styles: [`
    :host { display: block; }
    .admin-root { display: flex; min-height: 100vh; background: var(--bg-base); }

    /* ── Sidebar ── */
    .admin-sidebar {
      width: 240px; background: var(--bg-surface);
      border-right: 1px solid var(--bg-border);
      display: flex; flex-direction: column;
      position: fixed; top:0; left:0; bottom:0; z-index:200;
      transition: transform .3s;
      @media(max-width:768px){ transform: translateX(-100%); &.open{ transform:translateX(0); box-shadow: var(--shadow-lg); } }
    }
    .sidebar-overlay {
      display:none;
      @media(max-width:768px){ display:block; position:fixed; inset:0; background:rgba(0,0,0,.6); z-index:199; opacity:0; pointer-events:none; transition:opacity .3s; &.active{opacity:1;pointer-events:all;} }
    }
    .admin-sidebar-header {
      padding:24px 20px 20px; border-bottom:1px solid var(--bg-border);
      display:flex; align-items:center; justify-content:space-between;
    }
    .brand { display:flex; align-items:center; gap:10px; }
    .brand-icon { width:36px;height:36px; background:var(--accent); border-radius:10px; display:flex;align-items:center;justify-content:center; font-size:1.1rem; }
    .brand-name { font-family:var(--font-display); font-size:1.05rem; color:var(--text-primary); font-weight:600; span{color:var(--accent);} }
    .mobile-close { background:none;border:none;color:var(--text-muted);cursor:pointer;display:none; @media(max-width:768px){display:block;} }

    .admin-badge { display:flex;align-items:center;gap:10px; margin:12px; padding:14px 12px; background:var(--bg-elevated); border:1px solid var(--bg-border); border-radius:var(--radius-md);
      .admin-avatar { width:38px;height:38px;border-radius:50%; background:linear-gradient(135deg,#e8a838,#f59e0b); display:flex;align-items:center;justify-content:center; font-weight:700;color:#000;font-size:.9rem; }
      strong{display:block;font-size:.85rem;color:var(--text-primary);}
      small{font-size:.75rem;color:var(--accent);}
    }

    .admin-nav { flex:1;padding:8px 12px;display:flex;flex-direction:column;gap:4px; }
    .nav-item { display:flex;align-items:center;gap:12px; padding:10px 12px; border-radius:var(--radius-md); color:var(--text-secondary); font-size:.9rem; font-weight:500; background:none;border:none;cursor:pointer; width:100%; text-align:left; transition:var(--transition);
      &:hover{background:var(--bg-hover);color:var(--text-primary);}
      &.active{background:var(--accent-subtle);color:var(--accent);border:1px solid rgba(232,168,56,.15);}
    }
    .admin-sidebar-footer { padding:16px 12px; border-top:1px solid var(--bg-border); display:flex;gap:8px;align-items:center; }
    .control-btn { flex:0 0 40px;height:40px; background:var(--bg-elevated);border:1px solid var(--bg-border);border-radius:var(--radius-md);cursor:pointer;font-size:1.1rem; }
    .btn-logout { flex:1;padding:10px;background:var(--danger-bg);border:1px solid var(--danger);border-radius:var(--radius-md);color:var(--danger);cursor:pointer;font-size:.85rem;font-weight:600; }

    /* ── Topbar mobile ── */
    .admin-topbar { display:none; @media(max-width:768px){ display:flex;align-items:center;gap:12px; padding:12px 16px; background:var(--bg-surface); border-bottom:1px solid var(--bg-border); position:sticky;top:0;z-index:100; } }
    .hamburger { background:none;border:none;font-size:1.3rem;color:var(--text-primary);cursor:pointer; }
    .brand-name-mobile { font-family:var(--font-display);font-size:1.05rem;color:var(--text-primary);font-weight:600; span{color:var(--accent);} }

    /* ── Main ── */
    .admin-main { flex:1;margin-left:240px;padding:40px;min-height:100vh; @media(max-width:768px){margin-left:0;padding:20px 16px;} }

    /* ── Page Header ── */
    .page-header { display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;
      h2{font-family:var(--font-display);font-size:1.6rem;color:var(--text-primary);margin:0;}
      p{color:var(--text-muted);font-size:.9rem;margin:4px 0 0;}
    }

    /* ── Stats ── */
    .stats-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:24px; }
    .stat-card { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);padding:20px;
      .stat-icon{font-size:1.6rem;margin-bottom:8px;}
      .stat-label{font-size:.8rem;color:var(--text-muted);margin-bottom:4px;}
      .stat-value{font-family:var(--font-mono);font-size:1.3rem;color:var(--c,var(--accent));font-weight:700;}
      .stat-sub{font-size:.75rem;color:var(--text-muted);margin-top:4px;}
    }

    /* ── Cards ── */
    .card { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);overflow:hidden; }
    .card-header { padding:18px 20px;border-bottom:1px solid var(--bg-border); h3{margin:0;font-size:1rem;color:var(--text-primary);} }
    .mt-24 { margin-top:24px; }
    .table-footer { padding:12px 20px;font-size:.8rem;color:var(--text-muted);border-top:1px solid var(--bg-border); }

    /* ── Tabela ── */
    .table-wrap { overflow-x:auto; }
    .admin-table { width:100%;border-collapse:collapse;
      th { padding:10px 16px;font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted);text-align:left;background:var(--bg-elevated);border-bottom:1px solid var(--bg-border); }
      td { padding:12px 16px;font-size:.875rem;color:var(--text-secondary);border-bottom:1px solid var(--bg-border); }
      tr:last-child td{border-bottom:none;}
      tr:hover td{background:var(--bg-hover);}
      tr.row-inactive td{opacity:.55;}
    }
    .empty { text-align:center;color:var(--text-muted);padding:32px !important; }
    .muted { color:var(--text-muted) !important;font-size:.8rem !important; }
    .success { color:var(--success) !important; }
    .danger { color:var(--danger) !important; }

    /* ── Badges ── */
    .badge { display:inline-block;padding:2px 8px;border-radius:99px;font-size:.75rem;font-weight:600; }
    .badge-blue { background:rgba(59,130,246,.15);color:#3b82f6; }
    .badge-purple { background:rgba(168,85,247,.15);color:#a855f7; }
    .badge-green { background:var(--success-bg);color:var(--success); }
    .badge-red { background:var(--danger-bg);color:var(--danger); }

    .rank { display:inline-flex;width:24px;height:24px;border-radius:50%;background:var(--bg-elevated);align-items:center;justify-content:center;font-size:.75rem;font-weight:700;color:var(--accent); }

    /* ── Filtros ── */
    .filters-bar { display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;
      .form-control{flex:1;min-width:160px;}
    }
    .form-control { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-md);padding:9px 12px;color:var(--text-primary);font-size:.875rem;outline:none;
      &:focus{border-color:var(--accent);}
    }

    /* ── Role select ── */
    .role-select { background:var(--bg-elevated);border:1px solid var(--bg-border);border-radius:var(--radius-md);padding:4px 8px;color:var(--text-primary);font-size:.8rem;cursor:pointer; }

    /* ── Toggle btn ── */
    .toggle-btn { background:none;border:1px solid var(--bg-border);border-radius:var(--radius-md);padding:4px 10px;font-size:.78rem;cursor:pointer;color:var(--text-muted);transition:var(--transition);
      &.active{background:var(--success-bg);border-color:var(--success);color:var(--success);}
      &:not(.active){background:var(--danger-bg);border-color:var(--danger);color:var(--danger);}
    }

    /* ── Icon btns ── */
    .btn-icon { background:none;border:none;cursor:pointer;font-size:1rem;padding:4px 8px;border-radius:var(--radius-md);transition:var(--transition);
      &.danger:hover{background:var(--danger-bg);}
    }

    /* ── Activity bars ── */
    .activity-bars { display:flex;align-items:flex-end;gap:12px;padding:20px;min-height:120px; }
    .activity-bar-wrap { display:flex;flex-direction:column;align-items:center;gap:6px;flex:1; }
    .bar-pair { display:flex;align-items:flex-end;gap:3px; }
    .bar { width:14px;border-radius:4px 4px 0 0;min-height:4px;transition:height .3s; }
    .income-bar { background:var(--success); }
    .expense-bar { background:var(--danger); }
    .bar-label { font-size:.7rem;color:var(--text-muted); }
    .no-activity { color:var(--text-muted);font-size:.875rem;margin:auto; }
    .bar-legend { display:flex;align-items:center;gap:6px;padding:0 20px 16px;font-size:.8rem;color:var(--text-muted); }
    .legend-dot { display:inline-block;width:10px;height:10px;border-radius:50%; }
    .income-dot { background:var(--success); }
    .expense-dot { background:var(--danger); }

    /* ── Modal ── */
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px; }
    .modal { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);padding:28px;max-width:420px;width:100%;
      h3{margin:0 0 12px;color:var(--text-primary);}
      p{color:var(--text-secondary);font-size:.9rem;line-height:1.6;margin:0 0 24px;}
    }
    .modal-actions { display:flex;gap:12px;justify-content:flex-end; }
    .btn { padding:10px 20px;border-radius:var(--radius-md);font-size:.875rem;font-weight:600;cursor:pointer;border:none; }
    .btn-ghost { background:var(--bg-elevated);color:var(--text-primary);border:1px solid var(--bg-border); }
    .btn-danger { background:var(--danger);color:#fff; }

    /* ── Loader ── */
    .page-loader { display:flex;align-items:center;gap:12px;color:var(--text-muted);padding:40px 0; }
    .spinner { width:20px;height:20px;border:2px solid var(--bg-border);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite; }
    @keyframes spin { to{transform:rotate(360deg);} }

    .fade-in { animation:fadeIn .4s ease; }
    .stagger > * { animation:slideUp .4s ease both; }
    .stagger > *:nth-child(1){animation-delay:.05s}
    .stagger > *:nth-child(2){animation-delay:.1s}
    .stagger > *:nth-child(3){animation-delay:.15s}
    .stagger > *:nth-child(4){animation-delay:.2s}
    .stagger > *:nth-child(5){animation-delay:.25s}
    .stagger > *:nth-child(6){animation-delay:.3s}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  `]
})
export class AdminComponent implements OnInit {
  tab: 'dashboard' | 'users' = 'dashboard';
  sidebarOpen = false;

  stats: any = null;
  loadingStats = true;

  users: any[] = [];
  loadingUsers = false;
  userFilter = { search: '', role: '', active: '' };

  deleteTarget: any = null;

  constructor(
    public auth: AuthService,
    public theme: ThemeService,
    private adminSvc: AdminService,
    private router: Router
  ) {}

  ngOnInit() { this.loadStats(); }

  loadStats() {
    this.loadingStats = true;
    this.adminSvc.getStats().subscribe({
      next: d => { this.stats = d; this.loadingStats = false; },
      error: () => this.loadingStats = false
    });
  }

  loadUsers() {
    this.loadingUsers = true;
    this.adminSvc.getUsers(this.userFilter).subscribe({
      next: d => { this.users = d; this.loadingUsers = false; },
      error: () => this.loadingUsers = false
    });
  }

  changeRole(u: any) {
    this.adminSvc.updateUser(u.id, { role: u.role }).subscribe();
  }

  toggleActive(u: any) {
    const next = u.is_active ? 0 : 1;
    this.adminSvc.updateUser(u.id, { is_active: next }).subscribe({
      next: () => { u.is_active = next; },
      error: (e) => alert(e.error?.error ?? 'Erro')
    });
  }

  confirmDelete(u: any) { this.deleteTarget = u; }

  doDelete() {
    if (!this.deleteTarget) return;
    this.adminSvc.deleteUser(this.deleteTarget.id).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== this.deleteTarget.id);
        this.deleteTarget = null;
      },
      error: (e) => alert(e.error?.error ?? 'Erro')
    });
  }

  fmtKz(v: number): string {
    return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + ' Kz';
  }

  fmtDateBr(d: string): string {
    return d ? new Date(d).toLocaleDateString('pt-AO') : '-';
  }

  fmtDay(d: string): string {
    return d ? new Date(d + 'T00:00').toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit' }) : '';
  }

  barH(val: number, arr: any[], key: string): number {
    const max = Math.max(...arr.map((a: any) => +a[key] || 0));
    return max > 0 ? Math.max(4, Math.round((+val / max) * 80)) : 4;
  }
}
