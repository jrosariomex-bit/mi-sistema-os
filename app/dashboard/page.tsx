import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export const instant = false;

export default async function DashboardHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { count } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true });

  const roleLabels: Record<string, string> = {
    ceo: "CEO - Acceso Total",
    ventas: "Ventas - Área Legal",
    rrhh: "Recursos Humanos - Área IMSS",
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">
        Bienvenido, {profile?.full_name || profile?.email}
      </h1>
      <p className="text-gray-400 mb-8">{roleLabels[profile?.role || ""]}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#12121a] border border-gray-800 rounded-xl p-6">
          <p className="text-gray-400 text-sm">Documentos disponibles</p>
          <p className="text-4xl font-bold text-white mt-2">{count || 0}</p>
        </div>
        <div className="bg-[#12121a] border border-gray-800 rounded-xl p-6">
          <p className="text-gray-400 text-sm">Tu rol</p>
          <p className="text-2xl font-bold text-blue-400 mt-2 capitalize">{profile?.role}</p>
        </div>
        <div className="bg-[#12121a] border border-gray-800 rounded-xl p-6">
          <p className="text-gray-400 text-sm">Estado</p>
          <p className="text-2xl font-bold text-green-400 mt-2">● Activo</p>
        </div>
      </div>

      <div className="bg-[#12121a] border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Acceso rápido</h2>
        <p className="text-gray-400">
          Usa el menú lateral para navegar entre las secciones disponibles según tu rol.
        </p>
      </div>
    </div>
  );
}