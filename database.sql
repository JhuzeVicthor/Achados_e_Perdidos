-- Criação do Banco de Dados
CREATE DATABASE IF NOT EXISTS achados_perdidos_db;
USE achados_perdidos_db;

-- Tabela 1: Usuários (Representa quem usa o sistema)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela 2: Itens (Representa os achados e os perdidos)
CREATE TABLE itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo VARCHAR(20) NOT NULL COMMENT 'Valores: perdido, achado',
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT,
    local_ocorrencia VARCHAR(150),
    data_ocorrencia DATE,
    imagem_url VARCHAR(255) NULL,
    status VARCHAR(20) DEFAULT 'ativo' COMMENT 'Valores: ativo, resolvido',
    data_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_itens_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela 3: Mensagens (Representa o contato entre usuários no Modal)
CREATE TABLE mensagens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    remetente_id INT NOT NULL,
    texto TEXT NOT NULL,
    data_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mensagens_item FOREIGN KEY (item_id) REFERENCES itens(id) ON DELETE CASCADE,
    CONSTRAINT fk_mensagens_remetente FOREIGN KEY (remetente_id) REFERENCES usuarios(id) ON DELETE CASCADE
);