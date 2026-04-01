import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * Get the public URL for a product image from the 'products' bucket.
 * If the path is already a full URL, return it as is.
 */
export function getProductImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  
  // Our bucket name is 'products' and the path in DB is 'products/something.jpg'
  // So the URL is bucket/path
  const { data } = supabase.storage.from('products').getPublicUrl(path);
  return data.publicUrl;
}
