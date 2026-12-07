-- Tambahan kolom bonus/bon/potongan untuk riwayat gaji karyawan.
-- Jalankan di Supabase SQL Editor (project yang sama).

alter table public.wages add column if not exists "bonus" numeric default 0;
alter table public.wages add column if not exists "debtDeduction" numeric default 0;
alter table public.wages add column if not exists "lateDeduction" numeric default 0;

update public.wages set "bonus" = 0 where "bonus" is null;
update public.wages set "debtDeduction" = 0 where "debtDeduction" is null;
update public.wages set "lateDeduction" = 0 where "lateDeduction" is null;

select column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'wages'
order by ordinal_position;
