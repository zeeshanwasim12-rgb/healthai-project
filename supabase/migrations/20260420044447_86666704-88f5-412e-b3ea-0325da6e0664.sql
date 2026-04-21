-- Create private bucket for diagnosis images
insert into storage.buckets (id, name, public)
values ('diagnosis-images', 'diagnosis-images', false)
on conflict (id) do nothing;

-- RLS: each health worker can only access files under their own user_id folder
create policy "Users can view their own diagnosis images"
on storage.objects for select
using (bucket_id = 'diagnosis-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can upload their own diagnosis images"
on storage.objects for insert
with check (bucket_id = 'diagnosis-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can update their own diagnosis images"
on storage.objects for update
using (bucket_id = 'diagnosis-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete their own diagnosis images"
on storage.objects for delete
using (bucket_id = 'diagnosis-images' and auth.uid()::text = (storage.foldername(name))[1]);