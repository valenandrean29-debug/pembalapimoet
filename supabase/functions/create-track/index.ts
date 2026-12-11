import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

function createAdminClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKeysEnv = Deno.env.get("SUPABASE_SECRET_KEYS");
  const legacyServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  let secretKey = legacyServiceRoleKey;

  if (secretKeysEnv) {
    try {
      const secretKeys = JSON.parse(secretKeysEnv);
      secretKey = secretKeys.default ?? Object.values(secretKeys)[0] as string;
    } catch {
      throw new Error("SUPABASE_SECRET_KEYS bukan JSON yang valid.");
    }
  }

  if (!supabaseUrl || !secretKey) {
    throw new Error("Supabase URL atau secret key tidak tersedia.");
  }

  return createClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Gunakan method POST." }, 405);
  }

  try {
    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const content = typeof body?.content === "string" ? body.content.trim() : "";

    if (title.length < 1 || title.length > 80) {
      return jsonResponse(
        { error: "Judul harus terdiri dari 1 sampai 80 karakter." },
        400,
      );
    }

    if (content.length < 1 || content.length > 10000) {
      return jsonResponse(
        { error: "Teks harus terdiri dari 1 sampai 10.000 karakter." },
        400,
      );
    }

    const wordCount = content.split(/\s+/).filter(Boolean).length;
    if (wordCount < 50) {
      return jsonResponse(
        { error: "Teks track terlalu pendek untuk balapan. Tambahkan lirik lagi." },
        400,
      );
    }

    const supabase = createAdminClient();
    const { data: track, error } = await supabase
      .from("race_tracks")
      .insert({
        title,
        content,
        is_active: true,
      })
      .select("id, title, created_at")
      .single();

    if (error) {
      console.error("Gagal menyimpan track:", error);
      return jsonResponse({ error: "Track gagal disimpan." }, 500);
    }

    return jsonResponse({
      track: {
        ...track,
        word_count: wordCount,
      },
    });
  } catch (error) {
    console.error("create-track error:", error);
    return jsonResponse(
      { error: "Request tidak valid atau terjadi kesalahan server." },
      400,
    );
  }
});
