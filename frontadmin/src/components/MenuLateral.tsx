'use client'

import Cookies from "js-cookie";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { FiHelpCircle,FiMessageSquare , FiUsers, FiLogOut, FiGrid, FiBookOpen, FiAlertTriangle } from "react-icons/fi";

const menuItems = [
  { href: "/principal", label: "Visão Geral", icon: <FiGrid /> },
  { href: "/principal/usuarios", label: "Gerenciar Usuários", icon: <FiUsers /> },
  { href: "/principal/perguntas", label: "Gerenciar Perguntas", icon: <FiHelpCircle /> },
  { href: "/principal/respostas", label: "Gerenciar Respostas", icon: <FiMessageSquare /> },
  { href: "/principal/disciplinas", label: "Gerenciar Disciplinas", icon: <FiBookOpen /> },
    { href: "/principal/denuncias", label: "Gerenciar Denúncias", icon: <FiAlertTriangle /> }
];

export function MenuLateral() {
  const router = useRouter();
  const pathname = usePathname(); 

  const handleLogout = () => {
    Cookies.remove("admin_logado_id");
    Cookies.remove("admin_logado_nome");
    Cookies.remove("admin_logado_token");

    toast.success("Você saiu do sistema.");
    router.replace("/"); 
  };

  return (
    <aside
      id="default-sidebar"
      className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform sm:translate-x-0"
      aria-label="Sidebar"
    >
      <div className="flex flex-col h-full px-3 py-4 overflow-y-auto bg-white border-r border-gray-200">
        
        <div className="px-3 pb-4 mb-4 border-b border-gray-200">
          <Link href="/principal" className="flex items-center gap-3">
            <img src="/logo.png" className="h-8" alt="Askademia Logo" />
            <span className="text-xl font-bold text-gray-800">Askademia</span>
          </Link>
        </div>

        <ul className="space-y-2 font-medium flex-grow">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center p-3 rounded-lg transition-colors group
                    ${isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                >
                  <span className={`text-xl ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"}`}>
                    {item.icon}
                  </span>
                  <span className="ml-3">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center p-3 text-gray-600 rounded-lg hover:bg-red-100 hover:text-red-700 group transition-colors"
          >
            <FiLogOut className="text-xl text-gray-400 group-hover:text-red-600" />
            <span className="ml-3 font-medium">Sair do Sistema</span>
          </button>
        </div>
      </div>
    </aside>
  );
}