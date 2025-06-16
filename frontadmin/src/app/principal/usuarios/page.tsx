'use client'

import { useEffect, useState } from "react";
import Link from 'next/link';
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FiPlusCircle, FiLoader } from "react-icons/fi";

import { UsuarioI } from "@/utils/types/usuarios";
import ItemUsuario from "@/components/ItemUsuario";

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioI[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsuarios = async () => {
      setIsLoading(true);
      try {
        const token = Cookies.get("admin_logado_token");
        if (!token) {
          toast.error("Acesso negado. Faça login novamente.");
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios`, {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setUsuarios(data);
        } else {
          toast.error("Falha ao buscar usuários.");
        }
      } catch (error) {
        console.error("Erro de rede:", error);
        toast.error("Não foi possível conectar ao servidor.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsuarios();
  }, []);


  return (
    <div className='max-w-7xl mx-auto'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className="text-3xl font-bold text-gray-800">
          Gerenciar Usuários
        </h1>
      </div>
      

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="text-xs text-gray-600 uppercase bg-gray-100">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Nome</th>
              <th scope="col" className="px-6 py-4 font-semibold">E-mail</th>
              <th scope="col" className="px-6 py-4 font-semibold">Cargo</th>
              <th scope="col" className="px-6 py-4 font-semibold text-center">Remover</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (

              <tr>
                <td colSpan={4} className="text-center py-16">
                  <div className="flex justify-center items-center gap-3 text-gray-500">
                    <FiLoader className="animate-spin text-2xl" />
                    <span className="text-lg">Carregando usuários...</span>
                  </div>
                </td>
              </tr>
            ) : usuarios.length > 0 ? (

              usuarios.map(usuario => (
                <ItemUsuario
                  key={usuario.id}
                  usuario={usuario}
                  usuarios={usuarios}
                  setUsuarios={setUsuarios}
                />
              ))
            ) : (

              <tr>
                <td colSpan={4} className="text-center py-16 text-gray-500">
                  <p className="font-medium text-lg">Nenhum usuário encontrado.</p>
                  <p className="text-sm mt-1">Clique em "Adicionar Usuário" para começar.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}