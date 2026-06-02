DELIMITER $$

CREATE PROCEDURE cadastrar_provincia(
    IN p_nome VARCHAR(255),
    IN p_capital VARCHAR(255)
)
BEGIN
    DECLARE v_id INT;
    
    -- Verificar se a província já existe
    IF EXISTS (SELECT 1 FROM provincias WHERE nome = p_nome) THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Erro: Esta província já está cadastrada!';
    ELSE
        -- Inserir nova província (total_municipios começa com 0)
        INSERT INTO provincias (nome, capital, total_municipios, estado) 
        VALUES (p_nome, p_capital, 0, 1);
        
        SET v_id = LAST_INSERT_ID();
        
        -- Retornar sucesso
        SELECT 
            v_id AS id, 
            p_nome AS nome, 
            'Província cadastrada com sucesso!' AS mensagem,
            0 AS total_inicial_municipios;
    END IF;
END$$

DELIMITER ;