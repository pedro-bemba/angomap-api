DELIMITER $$

CREATE PROCEDURE cadastrar_municipio(
    IN p_nome VARCHAR(255),
    IN p_id_provincia INT
)
BEGIN
    DECLARE v_provincia_existe INT;
    DECLARE v_novo_total INT;
    
    -- Verificar se a província existe e está ativa
    SELECT COUNT(*) INTO v_provincia_existe 
    FROM provincias 
    WHERE id = p_id_provincia AND estado = 1;
    
    IF v_provincia_existe = 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Erro: Província não encontrada ou está inativa!';
    ELSEIF EXISTS (SELECT 1 FROM municipios WHERE nome = p_nome) THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Erro: Este município já está cadastrado!';
    ELSE
        -- Inserir novo município (sem capital, total_comunas começa com 0)
        INSERT INTO municipios (nome, id_provincia, total_comunas, estado) 
        VALUES (p_nome, p_id_provincia, 0, 1);
        
        -- Incrementar total_municipios na província (+1)
        UPDATE provincias 
        SET total_municipios = total_municipios + 1
        WHERE id = p_id_provincia;
        
        -- Buscar o novo total para retornar
        SELECT total_municipios INTO v_novo_total 
        FROM provincias WHERE id = p_id_provincia;
        
        -- Retornar sucesso
        SELECT 
            LAST_INSERT_ID() AS id, 
            p_nome AS nome, 
            'Município cadastrado com sucesso!' AS mensagem,
            p_id_provincia AS provincia_id,
            v_novo_total AS total_municipios_atualizado;
    END IF;
END$$

DELIMITER ;