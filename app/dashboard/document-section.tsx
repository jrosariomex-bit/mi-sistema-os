"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

interface DocType {
  key: string;
  label: string;
}

interface Document {
  id: string;
  doc_type: string;
  file_name: string;
  file_path: string;
  uploaded_at: string;
  notes: string | null;
}

export default function DocumentSection({
  title,
  category,
  docTypes,
  userId,
  canUpload,
}: {
  title: string;
  category: string;
  docTypes: DocType[];
  userId: string;
  canUpload: boolean;
}) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const supabase = createClient();

  const fetchDocuments = async () => {
    const { data } = await supabase
      .from("documents")
      .select("*")
      .eq("category", category)
      .order("uploaded_at", { ascending: false });
    setDocuments(data || []);
  };

  useEffect(() => {
    fetchDocuments();
  }, [category]);

  const handleUpload = async (docType: string, file: File) => {
    setUploading(docType);
    const filePath = `${category}/${docType}/${Date.now()}_${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("documentos")
      .upload(filePath, file);

    if (uploadError) {
      alert("Error al subir: " + uploadError.message);
      setUploading(null);
      return;
    }

    const { error: dbError } = await supabase.from("documents").insert({
      category,
      doc_type: docType,
      file_name: file.name,
      file_path: filePath,
      file_size: file.size,
      uploaded_by: userId,
      notes: notes || null,
    });

    if (dbError) {
      alert("Error al registrar: " + dbError.message);
    } else {
      setNotes("");
      fetchDocuments();
    }
    setUploading(null);
  };

  const getFileUrl = (path: string) => {
    const { data } = supabase.storage.from("documentos").getPublicUrl(path);
    return data.publicUrl;
  };

  const getDocsForType = (type: string) => documents.filter((d) => d.doc_type === type);

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">{title}</h1>

      <div className="space-y-6">
        {docTypes.map((dt) => (
          <div key={dt.key} className="bg-[#12121a] border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">📄 {dt.label}</h2>
              {canUpload && (
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Nota (opcional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-48"
                  />
                  <input
                    type="file"
                    ref={(el) => { fileRefs.current[dt.key] = el; }}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUpload(dt.key, file);
                    }}
                  />
                  <button
                    onClick={() => fileRefs.current[dt.key]?.click()}
                    disabled={uploading === dt.key}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white text-sm px-4 py-2 rounded-lg transition"
                  >
                    {uploading === dt.key ? "Subiendo..." : "📤 Subir"}
                  </button>
                </div>
              )}
            </div>

            {/* Lista de documentos */}
            {getDocsForType(dt.key).length === 0 ? (
              <p className="text-gray-500 text-sm italic">No hay documentos subidos aún.</p>
            ) : (
              <div className="space-y-2">
                {getDocsForType(dt.key).map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between bg-[#1a1a2e] rounded-lg px-4 py-3"
                  >
                    <div>
                      <p className="text-sm text-white">{doc.file_name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(doc.uploaded_at).toLocaleDateString("es-MX")}
                        {doc.notes && ` · ${doc.notes}`}
                      </p>
                    </div>
                    <a
                      href={getFileUrl(doc.file_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                    >
                      👁️ Ver / Descargar
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}