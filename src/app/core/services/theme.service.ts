import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private _theme = new BehaviorSubject<'dark' | 'light'>('dark');
  theme$ = this._theme.asObservable();

  constructor() {
    const saved = localStorage.getItem('theme') as 'dark' | 'light' | null;
    this.setTheme(saved ?? 'dark');
  }

  get current() { return this._theme.value; }

  setTheme(theme: 'dark' | 'light') {
    this._theme.next(theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }

  toggle() { this.setTheme(this.current === 'dark' ? 'light' : 'dark'); }
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  private _lang = new BehaviorSubject<'pt' | 'en'>('pt');
  lang$ = this._lang.asObservable();

  private translations: Record<string, Record<string, string>> = {
    pt: {
      // Navegação
      dashboard: 'Painel', transactions: 'Transacções', categories: 'Categorias',
      goals: 'Metas', budgets: 'Orçamentos', logout: 'Sair', admin: 'Administração',

      // Tipos
      income: 'Receita', expense: 'Despesa', balance: 'Saldo',

      // Acções
      add: 'Adicionar', edit: 'Editar', delete: 'Eliminar', save: 'Guardar',
      cancel: 'Cancelar', search: 'Pesquisar', export: 'Exportar',
      filter: 'Filtrar', all: 'Todos', confirm: 'Confirmar',
      close: 'Fechar', create: 'Criar', update: 'Actualizar',

      // Campos
      amount: 'Montante', date: 'Data', category: 'Categoria', notes: 'Notas',
      name: 'Nome', type: 'Tipo', color: 'Cor', icon: 'Ícone',
      description: 'Descrição', month: 'Mês',

      // Metas
      target: 'Objectivo', saved: 'Poupado', deadline: 'Prazo',
      progress: 'Progresso', deposit: 'Depositar',
      'new-goal': 'Nova meta', 'active-goals': 'Metas activas',
      'goal-reached': 'Meta atingida!', 'no-goals': 'Sem metas activas',
      'create-goal': 'Criar meta',

      // Orçamentos
      budget: 'Orçamento', spent: 'Gasto', remaining: 'Restante',
      'new-budget': 'Novo orçamento', 'monthly-budget': 'Orçamento mensal',
      'budget-exceeded': 'Orçamento ultrapassado!', 'no-budgets': 'Sem orçamentos definidos',
      'set-budget': 'Definir orçamento',
      'budget-desc': 'Define um limite de gastos por categoria para cada mês',

      // Dashboard
      'monthly-income': 'Receitas do mês', 'monthly-expense': 'Despesas do mês',
      'active-goals-count': 'Metas activas', 'monthly-evolution': 'Evolução mensal',
      'by-category': 'Por categoria', 'recent-transactions': 'Transacções recentes',
      'savings-goals': 'Metas de poupança', 'see-all': 'Ver todas',
      'no-expenses-month': 'Sem despesas este mês',
      'no-recent-transactions': 'Sem transacções recentes',
      'finance-overview': 'Visão geral das tuas finanças',
      'in-progress': 'em progresso',
      '6-months': '6 meses', expenses: 'Despesas',

      // Transacções
      'add-transaction': 'Adicionar transacção', 'edit-transaction': 'Editar transacção',
      'delete-transaction': 'Eliminar transacção', 'confirm-delete': 'Tens a certeza?',
      'no-transactions': 'Sem transacções', 'transactions-found': 'transacções encontradas',
      'search-notes': 'Pesquisar nas notas...', 'select-category': 'Seleccionar categoria',
      'select-type': 'Seleccionar tipo', 'date-from': 'De', 'date-to': 'Até',
      salary: 'Salário', freelance: 'Freelance', bonus: 'Bónus',
      allowance: 'Mesada', sales: 'Vendas', 'other-income': 'Outros rendimentos',
      food: 'Alimentação', transport: 'Transporte', housing: 'Habitação',
      health: 'Saúde', leisure: 'Lazer', education: 'Educação',
      savings: 'Poupança', internet: 'Internet', games: 'Jogos',
      shopping: 'Compras', fees: 'Propinas',

      // Categorias
      'add-category': 'Adicionar categoria', 'edit-category': 'Editar categoria',
      'no-categories': 'Sem categorias', 'income-categories': 'Categorias de receita',
      'expense-categories': 'Categorias de despesa',

      // Auth
      loading: 'A carregar...', 'no-data': 'Sem dados',
      welcome: 'Bem-vindo', login: 'Entrar', register: 'Registar',
      email: 'Email', password: 'Password', 'confirm-password': 'Confirmar password',
      'forgot-password': 'Esqueceste a password?', 'recover-password': 'Recuperar password',
      'have-account': 'Já tens conta?', 'no-account': 'Ainda não tens conta?',
      'create-account': 'Criar conta', 'sign-in': 'Iniciar sessão',
      language: 'Idioma', 'full-name': 'Nome completo',

      // Tempo
      'this-month': 'Este mês', 'last-month': 'Mês anterior', today: 'Hoje',

      // Mensagens
      'action-irreversible': 'Esta acção é irreversível.',
      'delete-confirm-msg': 'Tens a certeza que queres eliminar',
      success: 'Sucesso', error: 'Erro',
    },

    en: {
      // Navigation
      dashboard: 'Dashboard', transactions: 'Transactions', categories: 'Categories',
      goals: 'Goals', budgets: 'Budgets', logout: 'Logout', admin: 'Administration',

      // Types
      income: 'Income', expense: 'Expense', balance: 'Balance',

      // Actions
      add: 'Add', edit: 'Edit', delete: 'Delete', save: 'Save',
      cancel: 'Cancel', search: 'Search', export: 'Export',
      filter: 'Filter', all: 'All', confirm: 'Confirm',
      close: 'Close', create: 'Create', update: 'Update',

      // Fields
      amount: 'Amount', date: 'Date', category: 'Category', notes: 'Notes',
      name: 'Name', type: 'Type', color: 'Color', icon: 'Icon',
      description: 'Description', month: 'Month',

      // Goals
      target: 'Target', saved: 'Saved', deadline: 'Deadline',
      progress: 'Progress', deposit: 'Deposit',
      'new-goal': 'New goal', 'active-goals': 'Active goals',
      'goal-reached': 'Goal reached!', 'no-goals': 'No active goals',
      'create-goal': 'Create goal',

      // Budgets
      budget: 'Budget', spent: 'Spent', remaining: 'Remaining',
      'new-budget': 'New budget', 'monthly-budget': 'Monthly budget',
      'budget-exceeded': 'Budget exceeded!', 'no-budgets': 'No budgets defined',
      'set-budget': 'Set budget',
      'budget-desc': 'Set a spending limit per category for each month',

      // Dashboard
      'monthly-income': 'Monthly income', 'monthly-expense': 'Monthly expenses',
      'active-goals-count': 'Active goals', 'monthly-evolution': 'Monthly evolution',
      'by-category': 'By category', 'recent-transactions': 'Recent transactions',
      'savings-goals': 'Savings goals', 'see-all': 'See all',
      'no-expenses-month': 'No expenses this month',
      'no-recent-transactions': 'No recent transactions',
      'finance-overview': 'Overview of your finances',
      'in-progress': 'in progress',
      '6-months': '6 months', expenses: 'Expenses',

      // Transactions
      'add-transaction': 'Add transaction', 'edit-transaction': 'Edit transaction',
      'delete-transaction': 'Delete transaction', 'confirm-delete': 'Are you sure?',
      'no-transactions': 'No transactions', 'transactions-found': 'transactions found',
      'search-notes': 'Search in notes...', 'select-category': 'Select category',
      'select-type': 'Select type', 'date-from': 'From', 'date-to': 'To',
      salary: 'Salary', freelance: 'Freelance', bonus: 'Bonus',
      allowance: 'Allowance', sales: 'Sales', 'other-income': 'Other income',
      food: 'Food', transport: 'Transport', housing: 'Housing',
      health: 'Health', leisure: 'Leisure', education: 'Education',
      savings: 'Savings', internet: 'Internet', games: 'Games',
      shopping: 'Shopping', fees: 'Tuition fees',

      // Categories
      'add-category': 'Add category', 'edit-category': 'Edit category',
      'no-categories': 'No categories', 'income-categories': 'Income categories',
      'expense-categories': 'Expense categories',

      // Auth
      loading: 'Loading...', 'no-data': 'No data',
      welcome: 'Welcome', login: 'Login', register: 'Register',
      email: 'Email', password: 'Password', 'confirm-password': 'Confirm password',
      'forgot-password': 'Forgot password?', 'recover-password': 'Recover password',
      'have-account': 'Already have an account?', 'no-account': 'Don\'t have an account?',
      'create-account': 'Create account', 'sign-in': 'Sign in',
      language: 'Language', 'full-name': 'Full name',

      // Time
      'this-month': 'This month', 'last-month': 'Last month', today: 'Today',

      // Messages
      'action-irreversible': 'This action is irreversible.',
      'delete-confirm-msg': 'Are you sure you want to delete',
      success: 'Success', error: 'Error',
    }
  };

  constructor() {
    const saved = localStorage.getItem('lang') as 'pt' | 'en' | null;
    if (saved) this.setLang(saved);
  }

  get current() { return this._lang.value; }

  setLang(lang: 'pt' | 'en') {
    this._lang.next(lang);
    localStorage.setItem('lang', lang);
  }

  t(key: string): string {
    return this.translations[this.current][key] ?? key;
  }
}
