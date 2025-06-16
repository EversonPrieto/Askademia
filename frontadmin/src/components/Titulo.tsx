'use client'

import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FiLogOut, FiChevronDown, FiShield } from "react-icons/fi"; 
import { useState, useEffect } from "react";

const UserAvatar = ({ name }: { name: string }) => (
  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm ring-2 ring-white">
    {name?.charAt(0).toUpperCase()}
  </div>
);

const SkeletonLoader = () => (
  <div className="flex items-center gap-2">
    <div className="w-8 h-8 rounded-full bg-gray-300 animate-pulse"></div>
    <div className="h-4 w-20 bg-gray-300 rounded-md animate-pulse hidden sm:block"></div>
  </div>
);

export function Titulo() {
  const router = useRouter();
  const [adminNome, setAdminNome] = useState<string | null>(null);

  useEffect(() => {
    const nomeDoCookie = Cookies.get("admin_logado_nome");
    if (nomeDoCookie) {
      setAdminNome(nomeDoCookie);
    }
  }, []);

  const handleLogout = () => {
    Cookies.remove("admin_logado_id");
    Cookies.remove("admin_logado_nome");
    Cookies.remove("admin_logado_token");
    toast.success("Logout realizado com sucesso!");
    router.replace("/");
  };

  return (
    <nav className="bg-sky-200 fixed top-0 left-0 w-full z-40 shadow-sm border-b border-sky-200 pl-64">
      <div className="flex justify-between items-center mx-auto p-3 h-20">
        
        <div className="flex items-center gap-3">
          <FiShield className="text-blue-600 text-xl" />
          <h1 className="text-lg font-bold text-gray-700">
            Administração do Sistema
          </h1>
        </div>
        
        <div className="relative">
          {adminNome ? (
            <details className="group">
              <summary className="flex items-center gap-2 p-1.5 rounded-full hover:bg-sky-100 transition-colors cursor-pointer list-none">
                <UserAvatar name={adminNome} />
                <span className="font-medium text-gray-700 hidden sm:block">{adminNome}</span>
                <FiChevronDown className="ml-1 text-gray-500 transition-transform group-open:rotate-180" />
              </summary>

              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none py-1">
                <div className="px-4 py-3">
                  <p className="text-sm text-gray-900">Logado como</p>
                  <p className="text-sm font-medium text-gray-700 truncate">{adminNome}</p>
                </div>
                <div className="border-t border-gray-100"></div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <FiLogOut className="text-red-500" />
                  Sair do Sistema
                </button>
              </div>
            </details>
          ) : (
            <SkeletonLoader />
          )}
        </div>
      </div>
    </nav>
  );
}