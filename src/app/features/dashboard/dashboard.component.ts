import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FinanceService } from '../../core/services/finance.service';
import { I18nService } from '../../core/services/theme.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <div class="page-title">
          <h2>{{i18n.t('dashboard')}}</h2>
          <p>{{i18n.t('finance-overview')}}</p>
        </div>
        <input type="month" class="form-control month-picker" [(ngModel)]="selectedMonth" (change)="load()">
      </div>

      <div class="page-loader" *ngIf="loading">
        <div class="spinner"></div> <span>{{i18n.t('loading')}}</span>
      </div>

      <ng-container *ngIf="!loading && data">
        <div class="stats-grid stagger">
          <div class="stat-card" style="--c:var(--success);--bg:var(--success-bg)">
            <div class="stat-icon">💰</div>
            <div class="stat-label">{{i18n.t('monthly-income')}}</div>
            <div class="stat-value">{{fmtKz(data.totals.income)}}</div>
          </div>
          <div class="stat-card" style="--c:var(--danger);--bg:var(--danger-bg)">
            <div class="stat-icon">💸</div>
            <div class="stat-label">{{i18n.t('monthly-expense')}}</div>
            <div class="stat-value">{{fmtKz(data.totals.expense)}}</div>
          </div>
          <div class="stat-card" [style]="balanceStyle">
            <div class="stat-icon">⚖️</div>
            <div class="stat-label">{{i18n.t('balance')}}</div>
            <div class="stat-value" [class.amount-income]="data.totals.balance>=0" [class.amount-expense]="data.totals.balance<0">
              {{fmtKz(data.totals.balance)}}
            </div>
          </div>
          <div class="stat-card" style="--c:var(--accent);--bg:var(--accent-subtle)">
            <div class="stat-icon">🎯</div>
            <div class="stat-label">{{i18n.t('active-goals-count')}}</div>
            <div class="stat-value">{{data.goals.length}}</div>
            <div class="stat-sub">{{i18n.t('in-progress')}}</div>
          </div>
        </div>

        <div class="charts-row">
          <div class="card chart-card">
            <div class="card-header">
              <h3>{{i18n.t('monthly-evolution')}}</h3>
              <span class="badge badge-neutral">{{i18n.t('6-months')}}</span>
            </div>
            <div class="chart-wrap"><canvas #lineChart></canvas></div>
          </div>
          <div class="card chart-card-sm">
            <div class="card-header">
              <h3>{{i18n.t('by-category')}}</h3>
              <span class="badge badge-expense">{{i18n.t('expenses')}}</span>
            </div>
            <div class="chart-wrap chart-wrap-donut"><canvas #donutChart></canvas></div>
            <div class="legend">
              <div class="legend-item" *ngFor="let c of data.byCategory">
                <span class="dot" [style.background]="c.color"></span>
                <span class="legend-label">{{c.name}}</span>
                <span class="legend-val">{{fmtKz(c.total)}}</span>
              </div>
              <div class="empty-placeholder" *ngIf="!data.byCategory.length">
                <span>📊</span> {{i18n.t('no-expenses-month')}}
              </div>
            </div>
          </div>
        </div>

        <div class="bottom-row">
          <div class="card">
            <div class="card-header">
              <h3>{{i18n.t('recent-transactions')}}</h3>
              <a routerLink="/transactions" class="btn-link">{{i18n.t('see-all')}} →</a>
            </div>
            <div class="table-wrapper">
              <table>
                <thead><tr>
                  <th>{{i18n.t('date')}}</th>
                  <th>{{i18n.t('category')}}</th>
                  <th>{{i18n.t('notes')}}</th>
                  <th class="text-right">{{i18n.t('amount')}}</th>
                </tr></thead>
                <tbody>
                  <tr *ngFor="let t of data.recent">
                    <td class="text-muted">{{t.date | date:'dd/MM'}}</td>
                    <td>
                      <span class="cat-badge" [style.background]="t.category_color+'22'" [style.color]="t.category_color">
                        {{t.category_name ?? '—'}}
                      </span>
                    </td>
                    <td class="text-muted notes-td">{{t.notes || '—'}}</td>
                    <td class="text-right" [class.amount-income]="t.type==='income'" [class.amount-expense]="t.type==='expense'">
                      {{t.type==='income'?'+':'-'}}{{fmtKz(t.amount)}}
                    </td>
                  </tr>
                  <tr *ngIf="!data.recent.length">
                    <td colspan="4" class="empty-row">{{i18n.t('no-recent-transactions')}}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3>{{i18n.t('savings-goals')}}</h3>
              <a routerLink="/goals" class="btn-link">{{i18n.t('see-all')}} →</a>
            </div>
            <div class="goals-list">
              <div class="goal-item" *ngFor="let g of data.goals">
                <div class="flex-between mb-8">
                  <strong>{{g.title}}</strong>
                  <span class="pct-chip">{{g.progress_pct}}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width]="g.progress_pct+'%'" [style.background]="progressColor(+g.progress_pct)"></div>
                </div>
                <div class="flex-between mt-6 small-muted">
                  <span>{{fmtKz(g.saved_amount)}}</span>
                  <span>{{fmtKz(g.target_amount)}}</span>
                </div>
              </div>
              <div class="empty-state-sm" *ngIf="!data.goals.length">
                <span>🎯</span>
                <span>{{i18n.t('no-goals')}}</span>
                <a routerLink="/goals" class="btn-link">{{i18n.t('create-goal')}}</a>
              </div>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .month-picker { width: 160px; }
    .page-header { display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:28px;gap:16px;flex-wrap:wrap; }
    .page-title h2 { font-family:var(--font-display);font-size:1.7rem;color:var(--text-primary);margin:0; }
    .page-title p  { color:var(--text-muted);font-size:.9rem;margin:4px 0 0; }

    .stats-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px; }
    .stat-card { background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:var(--radius-lg);padding:20px;
      .stat-icon{font-size:1.5rem;margin-bottom:8px;}
      .stat-label{font-size:.78rem;color:var(--text-muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.05em;}
      .stat-value{font-family:var(--font-mono);font-size:1.25rem;color:var(--c,var(--accent));font-weight:700;}
      .stat-sub{font-size:.72rem;color:var(--text-muted);margin-top:4px;}
    }

    .charts-row { display:grid;grid-template-columns:1fr 360px;gap:20px;margin-bottom:24px; }
    @media(max-width:1100px){.charts-row{grid-template-columns:1fr;}}
    .chart-card { flex:1; }
    .chart-card-sm { display:flex;flex-direction:column; }
    .chart-wrap { position:relative;height:220px;width:100%; }
    .chart-wrap-donut { height:180px; }

    .legend { margin-top:12px;display:flex;flex-direction:column;gap:6px;max-height:160px;overflow-y:auto; }
    .legend-item { display:flex;align-items:center;gap:8px;font-size:.8rem; }
    .dot { width:9px;height:9px;border-radius:50%;flex-shrink:0; }
    .legend-label { flex:1;color:var(--text-secondary); }
    .legend-val { font-family:var(--font-mono);color:var(--text-primary);font-size:.76rem; }
    .empty-placeholder { display:flex;align-items:center;gap:8px;color:var(--text-muted);font-size:.85rem;padding:16px 0; }

    .bottom-row { display:grid;grid-template-columns:1fr 360px;gap:20px; }
    @media(max-width:1100px){.bottom-row{grid-template-columns:1fr;}}

    .cat-badge { padding:2px 8px;border-radius:99px;font-size:.76rem;font-weight:500; }
    .notes-td { max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-muted);font-size:.82rem; }
    .empty-row { text-align:center;color:var(--text-muted);padding:24px !important;font-size:.875rem; }
    .btn-link { font-size:.8rem;color:var(--accent);text-decoration:none;font-weight:500; }
    .btn-link:hover { text-decoration:underline; }

    .goals-list { display:flex;flex-direction:column;gap:16px;padding:4px 0; }
    .goal-item { padding:14px;background:var(--bg-elevated);border-radius:var(--radius-md);border:1px solid var(--bg-border); }
    .pct-chip { font-size:.72rem;font-family:var(--font-mono);font-weight:700;color:var(--accent);background:var(--accent-subtle);padding:2px 7px;border-radius:99px; }
    .mb-8 { margin-bottom:8px; }
    .mt-6 { margin-top:6px; }
    .small-muted { font-size:.72rem;color:var(--text-muted); }
    .empty-state-sm { display:flex;align-items:center;gap:10px;color:var(--text-muted);font-size:.875rem;padding:16px 0; }

    .page-loader { display:flex;align-items:center;gap:12px;color:var(--text-muted);padding:40px 0; }
    .spinner { width:20px;height:20px;border:2px solid var(--bg-border);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite; }
    @keyframes spin{to{transform:rotate(360deg);}}
    .fade-in{animation:fadeIn .4s ease;}
    .stagger>*{animation:slideUp .35s ease both;}
    .stagger>*:nth-child(1){animation-delay:.05s}
    .stagger>*:nth-child(2){animation-delay:.1s}
    .stagger>*:nth-child(3){animation-delay:.15s}
    .stagger>*:nth-child(4){animation-delay:.2s}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes slideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('lineChart')  lineChartRef!:  ElementRef<HTMLCanvasElement>;
  @ViewChild('donutChart') donutChartRef!: ElementRef<HTMLCanvasElement>;

  data: any = null;
  loading = true;
  selectedMonth = new Date().toISOString().slice(0, 7);
  private charts: any[] = [];

  constructor(public i18n: I18nService, private finance: FinanceService) {}

  ngOnInit()      { this.load(); }
  ngAfterViewInit() {}

  get balanceStyle() {
    return this.data?.totals?.balance >= 0
      ? '--c:var(--success);--bg:var(--success-bg)'
      : '--c:var(--danger);--bg:var(--danger-bg)';
  }

  load() {
    this.loading = true;
    this.finance.getSummary(this.selectedMonth).subscribe({
      next: d => { this.data = d; this.loading = false; setTimeout(() => this.renderCharts(), 100); },
      error: () => { this.loading = false; }
    });
  }

  fmtKz(v: number): string {
    return Number(v).toLocaleString('pt-AO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' Kz';
  }

  progressColor(pct: number): string {
    if (pct >= 100) return 'var(--success)';
    if (pct >= 60)  return 'var(--accent)';
    if (pct >= 30)  return 'var(--warning)';
    return 'var(--danger)';
  }

  renderCharts() {
    this.charts.forEach(c => c.destroy());
    this.charts = [];

    import('chart.js/auto').then(({ Chart }) => {
      const style  = getComputedStyle(document.documentElement);
      const get    = (v: string) => style.getPropertyValue(v).trim();
      const accent  = get('--accent');
      const success = get('--success');
      const danger  = get('--danger');
      const muted   = get('--text-muted');
      const border  = get('--bg-border');

      // Destroi qualquer instância anterior ligada ao canvas (evita o loop infinito)
      const destroyExisting = (el: HTMLCanvasElement) => {
        const existing = Chart.getChart(el);
        if (existing) existing.destroy();
      };

      if (this.lineChartRef && this.data?.monthly) {
        destroyExisting(this.lineChartRef.nativeElement);
        const incomeLabel  = this.i18n.t('income');
        const expenseLabel = this.i18n.t('expense');
        this.charts.push(new Chart(this.lineChartRef.nativeElement, {
          type: 'line',
          data: {
            labels: this.data.monthly.map((m: any) => m.month),
            datasets: [
              { label: incomeLabel,  data: this.data.monthly.map((m: any) => +m.income),  borderColor: success, backgroundColor: success+'22', tension: 0.4, fill: true, pointBackgroundColor: success },
              { label: expenseLabel, data: this.data.monthly.map((m: any) => +m.expense), borderColor: danger,  backgroundColor: danger+'22',  tension: 0.4, fill: true, pointBackgroundColor: danger },
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 400 },
            plugins: { legend: { labels: { color: muted, font: { family: 'DM Sans' } } } },
            scales: {
              x: { ticks: { color: muted }, grid: { color: border } },
              y: { beginAtZero: true, ticks: { color: muted }, grid: { color: border } },
            }
          }
        }));
      }

      if (this.donutChartRef && this.data?.byCategory?.length) {
        destroyExisting(this.donutChartRef.nativeElement);
        this.charts.push(new Chart(this.donutChartRef.nativeElement, {
          type: 'doughnut',
          data: {
            labels: this.data.byCategory.map((c: any) => c.name),
            datasets: [{
              data: this.data.byCategory.map((c: any) => +c.total),
              backgroundColor: this.data.byCategory.map((c: any) => c.color + 'cc'),
              borderColor:     this.data.byCategory.map((c: any) => c.color),
              borderWidth: 2,
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 400 },
            cutout: '65%',
            plugins: { legend: { display: false } }
          }
        }));
      }
    });
  }
}
