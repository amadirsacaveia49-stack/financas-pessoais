# Backend — Gestão Financeira Pessoal (PHP)

## Estrutura de pastas

```
financas-backend/
├── config/
│   ├── database.php       # Ligação PDO à base de dados
│   └── headers.php        # CORS + Content-Type JSON
├── auth/
│   ├── register.php       # POST  — criar conta
│   ├── login.php          # POST  — autenticar e obter JWT
│   ├── recover.php        # POST  — pedir reset de password
│   └── reset-password.php # POST  — redefinir password com token
├── transactions/
│   └── index.php          # GET / POST / PUT / DELETE
├── categories/
│   └── index.php          # GET / POST / PUT / DELETE
├── goals/
│   └── index.php          # GET / POST / PUT / DELETE
├── reports/
│   ├── summary.php        # GET  — dados do dashboard
│   └── export-csv.php     # GET  — download CSV (token via query string)
├── middleware/
│   └── auth.php           # auth_required(), respond(), error()
├── utils/
│   └── jwt.php            # JWT encode / decode
└── database.sql           # Script da base de dados
```

## Instalação

### 1. Base de dados
```sql
-- No phpMyAdmin ou linha de comandos MySQL:
SOURCE database.sql;
```

### 2. Configurar a ligação
Edita `config/database.php`:
```php
private string $host     = 'localhost';
private string $db_name  = 'financas_db';
private string $username = 'root';
private string $password = 'a_tua_password';
```

### 3. Chave secreta JWT
Edita `utils/jwt.php` e muda `$secret` para uma string aleatória forte.

### 4. Servidor
- Coloca a pasta em `htdocs/` (XAMPP) ou `www/` (WAMP/Laragon)
- URL base: `http://localhost/financas-backend/`

## Endpoints

| Método | URL                            | Auth | Descrição                   |
|--------|-------------------------------|------|-----------------------------|
| POST   | /auth/register.php            | ❌   | Criar conta                 |
| POST   | /auth/login.php               | ❌   | Login → devolve JWT         |
| POST   | /auth/recover.php             | ❌   | Pedir reset de password     |
| POST   | /auth/reset-password.php      | ❌   | Redefinir password          |
| GET    | /transactions/index.php       | ✅   | Listar transacções (filtros)|
| POST   | /transactions/index.php       | ✅   | Criar transacção            |
| PUT    | /transactions/index.php?id=X  | ✅   | Actualizar transacção       |
| DELETE | /transactions/index.php?id=X  | ✅   | Eliminar transacção         |
| GET    | /categories/index.php         | ✅   | Listar categorias           |
| POST   | /categories/index.php         | ✅   | Criar categoria             |
| PUT    | /categories/index.php?id=X    | ✅   | Actualizar categoria        |
| DELETE | /categories/index.php?id=X    | ✅   | Eliminar categoria          |
| GET    | /goals/index.php              | ✅   | Listar metas                |
| POST   | /goals/index.php              | ✅   | Criar meta                  |
| PUT    | /goals/index.php?id=X         | ✅   | Actualizar / depositar      |
| DELETE | /goals/index.php?id=X         | ✅   | Eliminar meta               |
| GET    | /reports/summary.php?month=X  | ✅   | Dados do dashboard          |
| GET    | /reports/export-csv.php       | token| Download CSV                |

## Autenticação
Todos os endpoints protegidos requerem o header:
```
Authorization: Bearer <token_jwt>
```
O token é devolvido pelo login e tem validade de 8 horas.
