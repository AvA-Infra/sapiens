-- Aprovação PISM: upload de vídeos e materiais direto na plataforma (Supabase Storage).
-- Buckets privados, sem policy para o navegador: a equipe envia por URL de upload assinada
-- (gerada no servidor depois de conferir o papel) e o aluno assiste por URL assinada de curta
-- duração (gerada no servidor depois de conferir que ele pode ver a aula). Só acrescenta.
begin;

insert into storage.buckets (id, name, public, allowed_mime_types)
values ('pism-videos', 'pism-videos', false, array['video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set public = false, allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, allowed_mime_types)
values ('pism-materiais', 'pism-materiais', false,
        array['application/pdf', 'image/png', 'image/jpeg', 'image/webp',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              'application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public = false, allowed_mime_types = excluded.allowed_mime_types;

commit;
