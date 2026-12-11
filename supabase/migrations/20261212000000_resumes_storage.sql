-- Storage for CV & tailoring (src/app/dashboard/cv) - none of this app's
-- buckets existed before. Private bucket, one folder per user
-- (resumes/<profile_id>/<filename>), RLS scoped the same way as the other
-- self-service tables in 20261211000000_job_seeker_dashboard.sql.
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

create policy "resumes_select_own" on storage.objects for select
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "resumes_insert_own" on storage.objects for insert
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "resumes_delete_own" on storage.objects for delete
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);
