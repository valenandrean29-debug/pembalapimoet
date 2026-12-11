import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function createAdminClient() {
  const url = Deno.env.get("SUPABASE_URL");
  const secretKeysEnv = Deno.env.get("SUPABASE_SECRET_KEYS");
  const legacyServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  let key = legacyServiceRoleKey;
  if (secretKeysEnv) {
    try {
      const secretKeys = JSON.parse(secretKeysEnv);
      key = secretKeys.default ?? Object.values(secretKeys)[0] as string;
    } catch {
      throw new Error("SUPABASE_SECRET_KEYS bukan JSON yang valid.");
    }
  }
  if (!url || !key) throw new Error("SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Gunakan method POST." }, 405);

  try {
    const body = await req.json();
    const roomCode = typeof body?.room_code === "string" ? body.room_code.trim().toUpperCase() : "";
    const action = body?.action === "heartbeat" || body?.action === "promote"
      ? body.action
      : "join";
    if (!/^[A-Z0-9]{6,8}$/.test(roomCode)) {
      return jsonResponse({ error: "Kode room tidak valid." }, 400);
    }

    const supabase = createAdminClient();
    const { data: room, error: roomError } = await supabase
      .from("race_rooms")
      .select("id, room_code, expires_at")
      .eq("room_code", roomCode)
      .maybeSingle();

    if (roomError) throw roomError;
    if (!room) return jsonResponse({ error: "Room tidak ditemukan." }, 404);
    if (new Date(room.expires_at).getTime() <= Date.now()) {
      return jsonResponse({ error: "Room sudah kedaluwarsa." }, 410);
    }

    if (action === "heartbeat" || action === "promote") {
      const playerId = typeof body?.player_id === "string" ? body.player_id : "";
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(playerId)) {
        return jsonResponse({ error: "ID pemain tidak valid." }, 400);
      }

      if (action === "promote") {
        const { data, error } = await supabase.rpc("promote_race_room_player", {
          p_room_code: roomCode,
          p_player_id: playerId,
        });
        if (error) {
          const message = error.message || "";
          if (message.includes("ROOM_NOT_FOUND")) return jsonResponse({ error: "Room tidak ditemukan." }, 404);
          if (message.includes("ROOM_EXPIRED")) return jsonResponse({ error: "Room sudah kedaluwarsa." }, 410);
          if (message.includes("PLAYER_NOT_FOUND") || message.includes("PLAYER_NOT_SEAT_2")) {
            return jsonResponse({ error: "Pemain tidak dapat mengambil alih room ini." }, 409);
          }
          if (message.includes("PLAYER_1_STILL_ACTIVE")) {
            return jsonResponse({ error: "Player 1 masih terhubung." }, 409);
          }
          console.error("promote race player RPC error:", error);
          return jsonResponse({ error: "Gagal mengambil alih room." }, 500);
        }
        return jsonResponse(data);
      }

      const { data: player, error } = await supabase
        .from("race_players")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("room_id", room.id)
        .eq("id", playerId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!player) return jsonResponse({ error: "Pemain tidak ditemukan di room ini." }, 404);
      return jsonResponse({ ok: true });
    }

    const displayName = typeof body?.display_name === "string" ? body.display_name.trim() : "";
    if (displayName.length < 1 || displayName.length > 24) {
      return jsonResponse({ error: "Nama harus terdiri dari 1 sampai 24 karakter." }, 400);
    }

    const returningPlayerId = typeof body?.returning_player_id === "string"
      ? body.returning_player_id
      : null;
    if (returningPlayerId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(returningPlayerId)) {
      return jsonResponse({ error: "ID pemain lama tidak valid." }, 400);
    }
    const { data, error } = await supabase.rpc("join_race_room", {
      p_room_code: roomCode,
      p_display_name: displayName,
      p_returning_player_id: returningPlayerId,
    });

    if (error) {
      const message = error.message || "";
      if (message.includes("ROOM_FULL")) return jsonResponse({ error: "Room sudah penuh." }, 409);
      if (message.includes("ROOM_NOT_FOUND")) return jsonResponse({ error: "Room tidak ditemukan." }, 404);
      if (message.includes("ROOM_EXPIRED")) return jsonResponse({ error: "Room sudah kedaluwarsa." }, 410);
      if (message.includes("INVALID_DISPLAY_NAME")) return jsonResponse({ error: "Nama pemain tidak valid." }, 400);
      console.error("join-room RPC error:", error);
      return jsonResponse({ error: "Gagal bergabung ke room." }, 500);
    }

    return jsonResponse(data);
  } catch (error) {
    console.error("join-room error:", error);
    return jsonResponse({ error: "Request tidak valid atau terjadi kesalahan server." }, 400);
  }
});
