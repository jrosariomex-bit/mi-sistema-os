import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import DocumentSection from "../document-section";

export const instant = false;

export default async function FiscalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "ceo") redirect("/dashboard");

  const docTypes = [
    { key: "cif", label: "CIF (Cédula de Identificación Fiscal)" },
    { key: "declaracion_mensual", label: "Declaraciones Mensuales" },
    { key: "declaracion_anual", label: "Declaración Anual" },
  ];

  return (
    <DocumentSection
      title="💰 Fiscal"
      category="fiscal"
      docTypes={docTypes}
      userId={user.id}
      canUpload={true}
    />
  );
}