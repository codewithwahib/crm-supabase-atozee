import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function uploadFiles(
  files: FileList | File[],
  folder: string
): Promise<{ name: string; url: string; size: number; type: string }[]> {
  const uploaded: { name: string; url: string; size: number; type: string }[] = [];

  for (const file of Array.from(files)) {
    const fileName = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`;

    const { error } = await supabase.storage
      .from('documents')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      throw new Error(error.message || 'Supabase storage upload failed');
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from('documents').getPublicUrl(fileName);

    uploaded.push({
      name: file.name,
      url: publicUrl,
      size: file.size,
      type: file.type,
    });
  }

  return uploaded;
}