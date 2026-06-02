create view Dados_Completos as 
select 
    p.id as ID, p.nome as Nome, p.total_municipios as Tot_Mun, p.capital as Capital,
    m.nome as M_Nome, m.total_comunas as Tot_Com,
    c.nome as C_Nome
from 
    provincias p 
        inner join municipios m on p.id = m.id_provincia
        inner join comunas c on m.id = c.id_municipio
where p.estado = 1 and m.estado = 1 and c.estado = 1;

create view Dados_Estado as
select 
    p.nome as Provincias, p.estado as ProvEstado,
    m.nome as Municipios, m.estado as MunEstado,
    c.nome as Comunas, c.estado as ComEstado
from
    provincias p
        inner join municipios m on p.id = m.id_provincia
        inner join comunas c on m.id = c.id_municipio;

create view Provincia_Municipio as
select 
    p.id as ProvID, p.nome as Provincias,
    m.id as MunID, m.nome as Municipios
from 
    provincias p inner join municipios m on p.id = m.id_provincia;

create view Provincia_Comuna as
select 
    p.id as ProvID, p.nome as Provincias,
    c.id as ComID, c.nome as Comunas
from 
    provincias p 
        inner join municipios m on p.id = m.id_provincia
        inner join comunas c on m.id = c.id_municipio;

create view Municipio_Comuna as
select 
    m.id as MunID, m.nome as Municipio,
    c.id as ComID, c.nome as Comunas
from 
    municipios m inner join comunas c on m.id = c.id_municipio;