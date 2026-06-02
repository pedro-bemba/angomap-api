create database angomap;
use angomap;

create table provincias(
    id int primary key auto_increment,
    nome varchar(255) not null unique,
    capital varchar(255) not null,
    latitude DECIMAL(10,8) NULL,
    longitude DECIMAL(11,8) NULL,
    criado_em datetime default current_timestamp,
    atualizado_em datetime on update current_timestamp,
    estado boolean default 1,
    total_municipios int default 0
);

create table municipios(
    id int primary key auto_increment,
    nome varchar(255) not null unique,
    id_provincia int not null,
    criado_em datetime default current_timestamp,
    atualizado_em datetime on update current_timestamp,
    estado boolean default 1,
    foreign key(id_provincia) references provincias(id),
    total_comunas int default 0
);

create table comunas(
    id int primary key auto_increment,
    nome varchar(255) not null unique,
    id_municipio int not null,
    criado_em datetime default current_timestamp,
    atualizado_em datetime on update current_timestamp,
    estado boolean default 1,
    foreign key(id_municipio) references municipios(id)
);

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

create table usuarios (
    id int primary key auto_increment,
    nome varchar(255) not null,
    email varchar(255) not null unique,
    senha varchar(255) not null,
    role enum('super_admin', 'admin', 'user') default 'user',
    estado boolean default 1,
    ultimo_login datetime null,
    criado_em datetime default current_timestamp,
    atualizado_em datetime on update current_timestamp
);

create table logs (
    id int primary key auto_increment,
    id_usuario int not null,
    acao varchar(100) not null, -- CREATE, UPDATE, DELETE, LOGIN, etc
    tabela_afetada varchar(100), -- provincias, municipios, comunas
    id_registro int, -- id do registro afetado
    descricao text, -- detalhes da operação
    ip varchar(45), -- IPv4 ou IPv6
    user_agent text,
    criado_em datetime default current_timestamp,
    foreign key (id_usuario) references usuarios(id)
);

CREATE TABLE feedback (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    mensagem TEXT NOT NULL,
    lido BOOLEAN DEFAULT FALSE,
    respondido BOOLEAN DEFAULT FALSE,
    resposta TEXT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME ON UPDATE CURRENT_TIMESTAMP,
    id_usuario INT NULL, -- se o utilizador estiver logado (opcional)
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL
);