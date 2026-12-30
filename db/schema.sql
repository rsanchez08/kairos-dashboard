create table if not exists classes (
  id text primary key, name text not null, ages text not null,
  orden int not null, password_hash text
);
create table if not exists sessions (
  token_hash text primary key,
  class_id text references classes(id) on delete cascade, -- null = director
  expires_at timestamptz not null
);
alter table sessions add column if not exists admin boolean not null default false;
-- contraseñas que el administrador cambia desde la app (la de directores)
create table if not exists app_passwords (account text primary key, password_hash text not null);
create table if not exists login_attempts (account text not null, at timestamptz not null default now());

create table if not exists teachers (
  id serial primary key, class_id text not null references classes(id),
  name text not null, gender text not null check (gender in ('M','F')),
  color text not null default '#14505c', active boolean not null default true,
  unique (class_id, id), unique (class_id, name)
);
create table if not exists students (
  id serial primary key, class_id text not null references classes(id),
  teacher_id int references teachers(id) on delete set null,
  name text not null, gender text check (gender in ('M','F')),
  level int check (level between 1 and 4), baptized boolean,
  phone text, address text, birth_date date, saved_date text, baptism_date text,
  serves boolean, ministries text,
  discipleship text check (discipleship in ('Lo estoy llevando','Ya lo llevé','No')), discipled_by text,
  active boolean not null default true,
  unique (class_id, id)
);
create table if not exists meetings (
  id serial primary key, class_id text not null references classes(id),
  day date not null, unique (class_id, day), unique (class_id, id)
);
create table if not exists attendance (
  class_id text not null, meeting_id int not null, student_id int not null,
  primary key (meeting_id, student_id),
  foreign key (class_id, meeting_id) references meetings(class_id, id) on delete cascade,
  foreign key (class_id, student_id) references students(class_id, id)
);
create table if not exists visits (
  id serial primary key, class_id text not null, student_id int not null,
  teacher_id int references teachers(id) on delete set null,
  day date not null, period text, description text, prayer text,
  foreign key (class_id, student_id) references students(class_id, id)
);
create table if not exists camp_signups (
  class_id text not null, student_id int not null,
  camp_teacher_id int references teachers(id) on delete set null,
  confirmed boolean not null default true, permit boolean not null default false,
  paid_full boolean not null default false,
  cost int not null default 39300, payments int not null default 0, sales int not null default 0,
  class_help int not null default 0, fair int not null default 0, donations int not null default 0,
  notes text,
  primary key (class_id, student_id),
  foreign key (class_id, student_id) references students(class_id, id)
);
create table if not exists events (
  id serial primary key, class_id text references classes(id), -- null = todas las clases
  title text not null, day date not null, at_time time, place text, description text
);
create table if not exists goals (
  id serial primary key, class_id text not null references classes(id), orden int not null default 0,
  title text not null, s text, a text, r text, owner text, note text,
  indicators jsonb not null default '[]'
);

-- datos que los jóvenes envían desde /formulario; un maestro los revisa antes de pasarlos a students
create table if not exists registrations (
  id serial primary key, class_id text not null references classes(id), created_at timestamptz not null default now(),
  name text not null, gender text check (gender in ('M','F')), baptized boolean,
  phone text, address text, birth_date date, saved_date text, baptism_date text,
  serves boolean, ministries text,
  discipleship text check (discipleship in ('Lo estoy llevando','Ya lo llevé','No')), discipled_by text
);

insert into classes (id, name, ages, orden) values
  ('ancla','Ancla Firme','11 años',1),
  ('vencedores','Más que Vencedores','12 años',2),
  ('dunamis','Dunamis','13 años',3),
  ('timoteo','Timoteo','14 años',4),
  ('moriah','Moriah','15 años',5),
  ('hebron','Hebrón','16-17 años',6),
  ('kairos','Kairós','18-19 años',7),
  ('siquem','Siquem','20-22 años',8),
  ('piedra','Piedra Angular','Mayores de 23',9)
on conflict (id) do update set name=excluded.name, ages=excluded.ages, orden=excluded.orden;

-- La lista del campamento es independiente de la lista de jóvenes: guarda su propio nombre.
alter table camp_signups add column if not exists id serial;
alter table camp_signups add column if not exists name text;
alter table camp_signups add column if not exists gender text check (gender in ('M','F'));
alter table camp_signups add column if not exists active boolean not null default true;
update camp_signups c set name=s.name, gender=s.gender, active=s.active from students s where c.name is null and s.id=c.student_id;
alter table camp_signups drop constraint if exists camp_signups_class_id_student_id_fkey;
alter table camp_signups drop constraint if exists camp_signups_pkey, add primary key (id);
alter table camp_signups alter column student_id drop not null;

-- edades de cada clase, para pasar a los jóvenes cuando cumplen años
alter table classes add column if not exists min_age int;
alter table classes add column if not exists max_age int;
update classes c set min_age=v.a, max_age=v.b
  from (values ('ancla',11,11),('vencedores',12,12),('dunamis',13,13),('timoteo',14,14),('moriah',15,15),('hebron',16,17),('kairos',18,19),('siquem',20,22),('piedra',23,200)) v(id,a,b)
  where c.id=v.id;
alter table students add column if not exists moved_from text;
alter table students add column if not exists moved_on date;
alter table students add column if not exists moved_seen boolean not null default false;

-- Supabase expone el esquema public por su API: con RLS y sin políticas, solo la app (dueña de las tablas) entra.
do $$
declare t text;
begin
  foreach t in array array['app_passwords','classes','sessions','login_attempts','teachers','students','meetings','attendance','visits','camp_signups','events','goals','registrations']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;
