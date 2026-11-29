import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import DocumentSection from "../document-section";

export const instant = false;

export default async function LegalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !["ceo", "ventas"].includes(profile.role)) redirect("/dashboard");

  const docTypes = [
    { key: "acta_constitutiva", label: "Acta Constitutiva" },
    { key: "poder_notarial", label: "Poder Notarial" },
  ];

  return (
    <DocumentSection
      title="⚖️ Legal"
      category="legal"
      docTypes={docTypes}
      userId={user.id}
      canUpload={["ceo", "ventas"].includes(profile.role)}
    />
  );
}