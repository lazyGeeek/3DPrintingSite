import { createClient } from "@supabase/supabase-js";
import type { Locale } from "next-intl";

import { HeaderInfo } from "@/components/home/header-info";
import { PrintType } from "@/components/print/print-type";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

export const createSupabaseClient = () =>
  createClient(supabaseUrl!, supabaseKey!);

interface StoredImage {
  bucket_id: string;
  object_path: string;
}

interface PrintRow {
  id: string;
  title: string;
  description: string;
  properties: string[] | null;
  description_en?: string | null;
  properties_en?: string[] | null;
  print_images: (StoredImage & { is_main: boolean })[];
}

interface HeaderRow {
  id: number;
  bucket_id: string;
  light_object_path: string | null;
  dark_object_path: string | null;
}

function getPublicImageUrl(
  supabase: ReturnType<typeof createSupabaseClient>,
  bucketId: string,
  objectPath: string,
): string {
  return supabase.storage.from(bucketId).getPublicUrl(objectPath).data
    .publicUrl;
}

// Loaders throw on query errors: a failed page refresh then keeps serving the
// last good page instead of caching an empty one.
export async function GetPrintsList(locale: Locale): Promise<PrintType[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("prints")
    // "*" also works on a database that has no English columns yet.
    .select("*, print_images(bucket_id, object_path, is_main)")
    .eq("is_published", true)
    .eq("print_images.is_published", true)
    .order("created_at")
    .order("id")
    .order("display_order", { referencedTable: "print_images" })
    .order("id", { referencedTable: "print_images" })
    .overrideTypes<PrintRow[], { merge: false }>();

  if (error) throw error;

  return data.map((item) => {
    const images = item.print_images.map((image) =>
      getPublicImageUrl(supabase, image.bucket_id, image.object_path),
    );
    const english = locale === "en";
    const mainIndex = item.print_images.findIndex((image) => image.is_main);

    return {
      Id: item.id,
      Title: item.title,
      // Untranslated prints fall back to Ukrainian.
      Description: (english && item.description_en) || item.description,
      Properties:
        (english && item.properties_en) || item.properties || undefined,
      // Fall back to the first image when no published image is marked as main.
      MainImage: images[Math.max(0, mainIndex)] ?? "",
      Images: images,
    };
  });
}

export async function GetHeadersList(): Promise<HeaderInfo[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("headers")
    .select("id, bucket_id, light_object_path, dark_object_path")
    .eq("is_published", true)
    .order("id")
    .overrideTypes<HeaderRow[], { merge: false }>();

  if (error) throw error;

  return data.map((item) => ({
    Id: String(item.id),
    LightImage: item.light_object_path
      ? getPublicImageUrl(supabase, item.bucket_id, item.light_object_path)
      : "",
    DarkImage: item.dark_object_path
      ? getPublicImageUrl(supabase, item.bucket_id, item.dark_object_path)
      : "",
  }));
}

export async function GetShowcaseImages(): Promise<string[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("showcase_images")
    .select("bucket_id, object_path")
    .eq("is_published", true)
    .order("display_order")
    .order("id")
    .overrideTypes<StoredImage[], { merge: false }>();

  if (error) throw error;

  return data.map((image) =>
    getPublicImageUrl(supabase, image.bucket_id, image.object_path),
  );
}
