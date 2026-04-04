
-- Create storage bucket for portraits
INSERT INTO storage.buckets (id, name, public) VALUES ('portraits', 'portraits', true);

-- Storage policies
CREATE POLICY "Users can upload own portraits" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portraits' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can read own portraits" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'portraits' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public can read portraits" ON storage.objects
  FOR SELECT TO anon
  USING (bucket_id = 'portraits');
