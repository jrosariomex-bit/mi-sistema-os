import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import DocumentSection from "../document-section";

export const instant = false;

export default async function ImssPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["ceo", "rrhh"].includes(profile.role)) redirect("/dashboard");

  const docTypes = [
    { key: "tarjeta_patronal", label: "Tarjeta de Identificación Patronal" },
    { key: "sipare", label: "Cédulas de Autodeterminación / SIPARE" },
    { key: "riesgo_trabajo", label: "Riesgo de Trabajo" },
  ];

  return (
    <DocumentSection
      title="🏥 IMSS"
      category="imss"
      docTypes={docTypes}
      userId={user.id}
      canUpload={["ceo", "rrhh"].includes(profile.role)}
    />
  );
}