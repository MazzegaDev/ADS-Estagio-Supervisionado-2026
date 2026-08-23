create table Usuario(
	usu_id int not null auto_increment,
   su_nome varchar(100) not null,
   usu_email varchar(100) not null unique,
   usu_senha varchar(255) not null,
	usu_adm boolean default true,
	primary key(usu_id)
);

create table Paciente(
	pac_id int not null auto_increment,
	pac_nome varchar(100) not null,
	pac_sobrenome varchar(100) not null,
	pac_telefone varchar(30) not null,
	pac_cpf varchar(14) not null unique,
	pac_sexo varchar(30) not null,
	pac_dataDeCadastro datetime not null,
	pac_status boolean default true,
   primary key(pac_id)
);

create table Profissional(
	prof_id int not null auto_increment,
	prof_nome varchar(100) not null,
	prof_dataCadastro datetime,
	prof_status boolean default true,
	usu_id int not null unique, 
   primary key(prof_id),
   constraint fk_usu_id 
   foreign key(usu_id) 
   references Usuario(usu_id)
   on delete cascade
);

create table Servico(
	serv_id int not null auto_increment,
	serv_nome varchar(100) not null,
	serv_preco decimal(10,2) not null,
	primary key(serv_id)
);

create table Agendamento(
	agen_id int not null auto_increment,
	agen_diaAgendamento datetime not null,
	agen_dataAgendamento datetime not null,
	agen_status enum("Agendado", "Finalizado", "Cancelado") not null,
	agen_tipo enum("Agendamento", "ReAgendamento") not null default "Agendamento";
	prof_id int not null,
	pac_id int not null,
	primary key(agen_id),
	constraint fk_prof_id foreign key(prof_id) references Profissional(prof_id),
	constraint fk_pac_id foreign key(pac_id) references Paciente(pac_id)
)

create table Avaliacao(
	ava_id int not null auto_increment,
	ava_desc varchar(150) not null,
	ava_observacao varchar(150) not null,
	ava_dataAvaliacao datetime not null,
	agen_id int not null,
	pac_id int not null,
	primary key(ava_id),
	constraint fk_agen_id foreign key(agen_id) references Agendamento(agen_id),
	constraint fk_pac_id foreign key(pac_id) references Paciente(pac_id)
)

create table Atendimento(
	ate_id int not null auto_increment,
	ate_dataAtendimento datetime not null,
	ate_horaInicio datetime not null,
	ate_horaFim datetime,
	primary key(ate_id),

	pac_id int not null,
	constraint fk_pac_id foreign key(pac_id) references Paciente(pac_id),
	ava_id int not null,
	constraint fk_ava_id foreign key(ava_id) references Avaliacao(ava_id),
	agen_id int not null,
	constraint fk_agen_id foreign key(agen_id) references Agendamento(agen_id),
	prof_id int not null,
	constraint fk_prof_id foreign key(prof_id) references Profissional(prof_id)


)