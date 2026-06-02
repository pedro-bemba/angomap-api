create table provincias(
    id int primary key auto_increment,
    nome varchar(255) not null unique,
    capital varchar(255) not null,
    criado_em datetime default current_timestamp,
    atualizado_em datetime on update current_timestamp,
    estado boolean default 1,
    total_municipios int default 0
);

create table municipios(
    id int primary key auto_increment,
    nome varchar(255) not null unique,
    capital varchar(255) not null,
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