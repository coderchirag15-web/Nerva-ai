import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const scope = body?.scope === "global" ? "global" : "local";

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await supabase.from("audit_logs").insert({
      user_id: user.id,
      event: scope === "global" ? "auth.logout.all_sessions" : "auth.logout.local",
    });
  }

  await supabase.auth.signOut({ scope });
  return NextResponse.json({ ok: true });
}