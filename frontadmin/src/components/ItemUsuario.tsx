'use client'

import { Dispatch, SetStateAction, useState } from "react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { FiTrash2 } from "react-icons/fi";
import { UsuarioI, TipoUsuario } from "@/utils/types/usuarios";

const tiposDisponiveis: TipoUsuario[] = ["ALUNO", "MONITOR", "PROFESSOR"];

interface ItemUsuarioProps {
  usuario: UsuarioI;
  usuarios: UsuarioI[];
  setUsuarios: Dispatch<SetStateAction<UsuarioI[]>>;
}

export default function ItemUsuario({ usuario, usuarios, setUsuarios }: ItemUsuarioProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleTipoChange(novoTipo: TipoUsuario) {
    setIsUpdating(true);

    const promise = () => new Promise(async (resolve, reject) => {
      const token = Cookies.get("admin_logado_token");
      if (!token) return reject("Token não encontrado. Faça login novamente.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL_API}/usuarios/${usuario.id}/tipo`,
        {
          method: "PATCH",
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ tipo: novoTipo }),
        }
      );

      if (response.ok) {
        const usuarioAtualizado = await response.json();
        setUsuarios(usuarios.map(u => u.id === usuario.id ? usuarioAtualizado : u));
        resolve(usuarioAtualizado);
      } else {
        const errorData = await response.json();
        reject(errorData.erro || "Falha ao atualizar tipo.");
      }
    });

    toast.promise(promise, {
      loading: `Alterando tipo de ${usuario.nome}...`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      success: (data: any) => `Tipo de ${data.nome} alterado para ${data.tipo} com sucesso!`,
      error: (err) => `Erro: ${err}`,
      finally: () => setIsUpdating(false),
    });
  }

  async function handleExcluir() {
    const promise = () => new Promise(async (resolve, reject) => {
      const token = Cookies.get("admin_logado_token");
      if (!token) return reject("Token não encontrado. Faça login novamente.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL_API}/usuarios/${usuario.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        setUsuarios(usuarios.filter((u) => u.id !== usuario.id));
        resolve(usuario.nome);
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Não foi possível excluir.");
      }
    });

    toast.promise(promise, {
      loading: `Excluindo usuário ${usuario.nome}...`,
      success: (nome) => `Usuário ${nome} excluído com sucesso!`,
      error: (err) => `Erro: ${err}`,
    });
  }

  return (
    <tr
      key={usuario.id}
      className="bg-white border-b hover:bg-gray-50"
    >
      <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
        {usuario.nome}
      </td>

      <td className="px-6 py-4 text-gray-600">
        {usuario.email}
      </td>

      <td className="px-6 py-4">
        <select
          value={usuario.tipo}
          onChange={(e) => handleTipoChange(e.target.value as TipoUsuario)}
          disabled={isUpdating}
          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 disabled:opacity-50 disabled:cursor-wait"
        >
          {tiposDisponiveis.map(tipo => (
            <option key={tipo} value={tipo}>{tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase()}</option>
          ))}
        </select>
      </td>

      <td className="px-6 py-4 text-center">
        <button
          onClick={handleExcluir}
          className="p-2 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors"
          title={`Excluir ${usuario.nome}`}
        >
          <FiTrash2 className="text-lg" />
        </button>
      </td>
    </tr>
  );
}