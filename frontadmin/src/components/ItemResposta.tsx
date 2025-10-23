'use client'

import { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { FiTrash2 } from "react-icons/fi";
import { RespostaAdminI } from "@/utils/types/respostas";

interface ItemRespostaProps {
  resposta: RespostaAdminI;
  respostas: RespostaAdminI[];
  setRespostas: Dispatch<SetStateAction<RespostaAdminI[]>>;
}

export default function ItemResposta({ resposta, respostas, setRespostas }: ItemRespostaProps) {

async function handleExcluir() {
  const promise = () => new Promise(async (resolve, reject) => {
    try {
      const token = Cookies.get("admin_logado_token");
      const adminId = Cookies.get("admin_logado_id");
      const adminTipo = 'PROFESSOR';

      if (!token || !adminId) {
        return reject("Sessão de admin inválida. Faça login novamente.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL_API}/respostas/${resposta.id}`,
        {
          method: "DELETE",
          headers: { 
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            usuarioId: Number(adminId),
            usuarioTipo: adminTipo
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Falha na requisição.");
      }
      setRespostas(respostas.filter((r) => r.id !== resposta.id));
      resolve(resposta.descricao);

    } catch (error) {
      reject(error instanceof Error ? error.message : "Não foi possível excluir a resposta.");
    }
  });

  toast.promise(promise, {
    loading: "Excluindo resposta...",
    success: (descricao) => `Resposta "${String(descricao).substring(0, 30)}..." excluída!`,
    error: (err) => `Erro: ${err}`, 
  });
}

  return (
    <tr
      key={resposta.id}
      className="bg-white border-b hover:bg-gray-50"
    >
      <td className="px-6 py-4 font-medium text-gray-900 max-w-md truncate" title={resposta.descricao}>
        {resposta.descricao}
      </td>
      <td className="px-6 py-4 text-gray-600">
        {resposta.usuario?.nome || 'Usuário Deletado'}
      </td>
      <td className="px-6 py-4 text-gray-600 max-w-xs truncate" title={resposta.pergunta.titulo}>
        <Link 
          href={`${process.env.NEXT_PUBLIC_URL_WEB}/disciplinas/${resposta.pergunta.disciplinaId}`} 
          target="_blank" 
          className="hover:text-blue-600 hover:underline"
        >
          {resposta.pergunta.titulo}
        </Link>
      </td>
      <td className="px-6 py-4 text-gray-600">
        {new Date(resposta.createdAt).toLocaleDateString('pt-BR')}
      </td>
      <td className="px-6 py-4 text-center">
        <button 
          onClick={handleExcluir} 
          className="p-2 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors"
          title="Excluir resposta"
        >
          <FiTrash2 className="text-lg" />
        </button>
      </td>
    </tr>
  );
}