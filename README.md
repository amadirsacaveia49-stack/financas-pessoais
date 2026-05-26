# Frontend — Gestão Financeira Pessoal (Angular 17)

## Stack
- **Angular 17** (Standalone Components, Signals-ready)
- **Chart.js 4** — gráficos de linha e donut
- **SCSS** — design system completo com CSS Variables
- **Fontes:** Playfair Display + DM Sans + DM Mono

## Design
- Tema escuro por defeito com suporte a tema claro
- Paleta: fundo dark (#0d0d0f) com acentos dourados/âmbar (#e8a838)
- Tipografia elegante (Playfair Display para títulos, DM Sans para texto)
- Animações CSS: fade-in, slide-up, stagger
- 100% responsivo (mobile + tablet + desktop)

## Estrutura
```
src/app/
├── core/
│   ├── services/
│   │   ├── auth.service.ts      # Login, registo, JWT
│   │   ├── finance.service.ts   # CRUD transacções, categorias, metas
│   │   └── theme.service.ts     # Tema claro/escuro + i18n (pt/en)
│   ├── guards/
│   │   └── auth.guard.ts        # Protecção de rotas
│   └── interceptors/
│       └── auth.interceptor.ts  # Injeta Bearer token
├── shared/components/
│   └── layout/
│       └── layout.component.ts  # Sidebar + topbar mobile
└── features/
    ├── auth/
    │   ├── login/               # Página de login
    │   ├── register/            # Página de registo
    │   └── recover/             # Recuperação de password
    ├── dashboard/               # Gráficos + estatísticas + metas
    ├── transactions/            # CRUD + filtros + exportação CSV
    ├── categories/              # CRUD visual com ícones e cores
    └── goals/                   # Metas com barras de progresso
```

## Instalação

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
ng serve

# Aceder em: http://localhost:4200
```

## Funcionalidades implementadas

✅ Autenticação completa (registo, login, logout, recuperar password)  
✅ Dashboard com gráficos de linha (evolução mensal) e donut (por categoria)  
✅ CRUD de transacções com filtros por tipo, categoria, datas e pesquisa  
✅ CRUD de categorias com ícones emoji e cor personalizada  
✅ Metas de poupança com barras de progresso e depósito incremental  
✅ Modo claro / escuro com toggle  
✅ Suporte a 2 idiomas: Português e Inglês  
✅ Exportação de transacções em CSV  
✅ Interface responsiva (mobile + desktop)  
✅ Paginação na listagem de transacções  
✅ Categorias padrão criadas automaticamente no registo  
✅ JWT com validade de 8 horas  

## Configuração do backend
Em `src/app/core/services/auth.service.ts` e `finance.service.ts`, 
altera a variável `apiUrl` / `api` para apontar para o teu servidor:

```typescript
private api = 'http://localhost/financas-backend';
```
