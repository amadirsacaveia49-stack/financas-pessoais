-- ============================================================
-- Sistema de Gestão Financeira Pessoal
-- Script SQL — executar no phpMyAdmin ou linha de comandos
-- ============================================================

CREATE DATABASE IF NOT EXISTS financas_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE financas_db;

-- ------------------------------------------------------------
-- Tabela: users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)              NOT NULL,
    email         VARCHAR(150)              NOT NULL UNIQUE,
    password_hash VARCHAR(255)              NOT NULL,
    language      ENUM('pt','en')           NOT NULL DEFAULT 'pt',
    role          ENUM('user','admin')      NOT NULL DEFAULT 'user',
    is_active     TINYINT(1)               NOT NULL DEFAULT 1,
    created_at    TIMESTAMP                NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP                NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Utilizador admin padrão (password: Admin@123)
INSERT IGNORE INTO users (name, email, password_hash, language, role)
VALUES ('Administrador', 'admin@financaspro.ao',
        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pt', 'admin');

-- ------------------------------------------------------------
-- Tabela: password_resets
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_resets (
    user_id    INT UNSIGNED NOT NULL,
    token      VARCHAR(64)  NOT NULL UNIQUE,
    expires_at DATETIME     NOT NULL,
    PRIMARY KEY (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Tabela: categories
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED             NOT NULL,
    name    VARCHAR(80)              NOT NULL,
    type    ENUM('income','expense') NOT NULL,
    icon    VARCHAR(60)              NOT NULL DEFAULT 'ti-tag',
    color   VARCHAR(10)              NOT NULL DEFAULT '#6b7280',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_categories_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Tabela: transactions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
    id          INT UNSIGNED               PRIMARY KEY AUTO_INCREMENT,
    user_id     INT UNSIGNED               NOT NULL,
    category_id INT UNSIGNED               NULL,
    type        ENUM('income','expense')   NOT NULL,
    amount      DECIMAL(15,2)              NOT NULL CHECK (amount > 0),
    date        DATE                       NOT NULL,
    notes       VARCHAR(255)               NOT NULL DEFAULT '',
    created_at  TIMESTAMP                  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_transactions_user_date (user_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Tabela: goals (metas de poupança)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS goals (
    id            INT UNSIGNED   PRIMARY KEY AUTO_INCREMENT,
    user_id       INT UNSIGNED   NOT NULL,
    title         VARCHAR(120)   NOT NULL,
    description   VARCHAR(255)   NOT NULL DEFAULT '',
    target_amount DECIMAL(15,2)  NOT NULL CHECK (target_amount > 0),
    saved_amount  DECIMAL(15,2)  NOT NULL DEFAULT 0.00,
    deadline      DATE           NULL,
    created_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_goals_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Tabela: budgets (orçamentos mensais por categoria)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS budgets (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     INT UNSIGNED    NOT NULL,
    category_id INT UNSIGNED    NOT NULL,
    month       CHAR(7)         NOT NULL COMMENT 'formato YYYY-MM',
    amount      DECIMAL(15,2)   NOT NULL CHECK (amount > 0),
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_budget (user_id, category_id, month),
    FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
