-- Xendit invoice for the full song, set when checkout starts.
alter table public.songs add column invoice_id text;
