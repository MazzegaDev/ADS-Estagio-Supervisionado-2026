CREATE TABLE IF NOT EXISTS reset_senha (
  id INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  token VARCHAR(64) NOT NULL,
  expiracao DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY token (token),
  KEY id_usuario (id_usuario),
  CONSTRAINT reset_senha_ibfk_1 FOREIGN KEY (id_usuario) REFERENCES usuario (id) ON DELETE CASCADE
);
