import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function supabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  return createClient(url, key);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  if (!email) return NextResponse.json({ error: "email requerido" }, { status: 400 });
  const supabase = supabaseServer();
  const { data } = await supabase.from("spins").select("*").eq("email", email).maybeSingle();
  return NextResponse.json(data || null);
}

export async function POST(request) {
  const body = await request.json();
  const { name, email, prize, code, timestamp } = body || {};
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("spins").insert([{ name, email, prize, code, timestamp }]).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
