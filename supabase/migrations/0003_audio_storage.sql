-- Private bucket for generated audio. Only the server (secret key) reads and writes it.
insert into storage.buckets (id, name, public) values ('songs', 'songs', false)
on conflict (id) do nothing;
