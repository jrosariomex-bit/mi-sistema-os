import { createClient } from "@/utils/supabase/server";
import Sidebar from "./sidebar";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  // Si no hay usuario, lo mostramos en pantalla en vez de redirigir en silencio
  if (!user) {
    return (
      <div style={{ color: "white", padding: 40, fontFamily: "monospace" }}>
        <h1>🔍 DIAGNÓSTICO: El servidor NO ve tu sesión</h1>
        <p>Error de getUser: {userError ? userError.message : "(sin error, pero user vacío)"}</p>
      </div>
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Si hay usuario pero no perfil, lo mostramos
  if (!profile) {
    return (
      <div style={{ color: "white", padding: 40, fontFamily: "monospace" }}>
        <h1>🔍 DIAGNÓSTICO: Sesión OK, pero falló tu perfil</h1>
        <p>User ID: {user.id}</p>
        <p>Error de profile: {profileError ? profileError.message : "(sin perfil encontrado)"}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <Sidebar role={profile.role} userName={profile.full_name || profile.email} />
      <main className="flex-1 ml-64 p-8">{children}</main>
    </div>
  );
}