DELIMITER $$

CREATE PROCEDURE sp_cadastrar_comuna(
    IN p_nome VARCHAR(255),
    IN p_id_municipio INT
)
BEGIN
    DECLARE v_municipio_existe INT;
    DECLARE v_id_provincia INT;
    DECLARE v_novo_total_comunas INT;
    DECLARE v_novo_total_municipios INT;
    
    -- Verificar se o município existe e está ativo
    SELECT COUNT(*), id_provincia INTO v_municipio_existe, v_id_provincia
    FROM municipios 
    WHERE id = p_id_municipio AND estado = 1;
    
    IF v_municipio_existe = 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Erro: Município não encontrado ou está inativo!';
    ELSEIF EXISTS (SELECT 1 FROM comunas WHERE nome = p_nome) THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Erro: Esta comuna já está cadastrada!';
    ELSE
        -- Inserir nova comuna
        INSERT INTO comunas (nome, id_municipio, estado) 
        VALUES (p_nome, p_id_municipio, 1);
        
        -- Incrementar total_comunas no município (+1)
        UPDATE municipios 
        SET total_comunas = total_comunas + 1
        WHERE id = p_id_municipio;
        
        -- Buscar o novo total de comunas
        SELECT total_comunas INTO v_novo_total_comunas 
        FROM municipios WHERE id = p_id_municipio;
        
        -- NOTA: O total_municipios da província NÃO é alterado porque continua o mesmo
        -- Apenas o total_comunas do município é incrementado
        
        -- Retornar sucesso
        SELECT 
            LAST_INSERT_ID() AS id, 
            p_nome AS nome, 
            'Comuna cadastrada com sucesso!' AS mensagem,
            p_id_municipio AS municipio_id,
            v_novo_total_comunas AS total_comunas_atualizado;
    END IF;
END$$

DELIMITER ;