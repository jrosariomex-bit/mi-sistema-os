"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const menuItems = [
  {
    category: "Legal",
    icon: "⚖️",
    href: "/dashboard/legal",
    roles: ["ceo", "ventas"],
    items: ["Acta Constitutiva", "Poder Notarial"],
  },
  {
    category: "Fiscal",
    icon: "💰",
    href: "/dashboard/fiscal",
    roles: ["ceo"],
    items: ["CIF", "Declaraciones Mensuales", "Declaración Anual"],
  },
  {
    category: "IMSS",
    icon: "🏥",
    href: "/dashboard/imss",
    roles: ["ceo", "rrhh"],
    items: ["Tarjeta Patronal", "SIPARE", "Riesgo de Trabajo"],
  },
];

export default function Sidebar({ role, userName }: { role: string; userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const roleLabels: Record<string, string> = {
    ceo: "CEO",
    ventas: "Ventas",
    rrhh: "Recursos Humanos",
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#12121a] border-r border-gray-800 flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-lg font-bold text-white">Sistema Admin</h1>
        <p className="text-xs text-gray-500 mt-1">Jaime Rosario</p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
            pathname === "/dashboard"
              ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
              : "text-gray-400 hover:bg-gray-800 hover:text-white"
          }`}
        >
          <span>🏠</span>
          <span className="font-medium">Inicio</span>
        </Link>

        {menuItems
          .filter((item) => item.roles.includes(role))
          .map((item) => (
            <div key={item.category}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  pathname.startsWith(item.href)
                    ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                <span className="font-medium">{item.category}</span>
              </Link>
              {pathname.startsWith(item.href) && (
                <div className="ml-10 mt-1 space-y-1">
                  {item.items.map((sub) => (
                    <p key={sub} className="text-xs text-gray-500 py-1">• {sub}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
      </nav>

      <div className="p-4 border-t border-gray-800 bg-[#12121a]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-white truncate">{userName}</p>
            <p className="text-xs text-gray-500">{roleLabels[role] || role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-400 bg-red-900/20 hover:bg-red-900/40 border border-red-800/50 rounded-lg transition"
        >
          🚪 Cerrar sesión
        </button>
      </div>

    </aside>
  );
}