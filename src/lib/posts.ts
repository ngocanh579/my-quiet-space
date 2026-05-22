import { supabase } from "@/integrations/supabase/client";

const BUCKET = "journal-images";

export interface Post {
  id: string;
  user_id: string;
  image_url: string;
  caption: string | null;
  mood: string | null;
  created_at: string;
  updated_at: string;
}

export async function listPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Post[];
}

export async function getPost(id: string): Promise<Post> {
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).single();
  if (error) throw error;
  return data as Post;
}

export async function uploadImage(file: File, userId: string): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** Get a signed URL for displaying a private image (cached briefly via map). */
const urlCache = new Map<string, { url: string; exp: number }>();
export async function signedUrl(path: string): Promise<string> {
  const now = Date.now();
  const hit = urlCache.get(path);
  if (hit && hit.exp > now) return hit.url;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error) throw error;
  urlCache.set(path, { url: data.signedUrl, exp: now + 3500_000 });
  return data.signedUrl;
}

export async function createPost(input: {
  imagePath: string;
  caption: string | null;
  mood: string | null;
  userId: string;
}): Promise<Post> {
  const { data, error } = await supabase
    .from("posts")
    .insert({
      user_id: input.userId,
      image_url: input.imagePath,
      caption: input.caption,
      mood: input.mood,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as Post;
}

export async function updatePost(id: string, patch: { caption?: string | null; mood?: string | null }): Promise<void> {
  const { error } = await supabase.from("posts").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deletePost(post: Post): Promise<void> {
  // best-effort delete image
  await supabase.storage.from(BUCKET).remove([post.image_url]).catch(() => {});
  const { error } = await supabase.from("posts").delete().eq("id", post.id);
  if (error) throw error;
}
