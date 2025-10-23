'use client'

import { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { FiTrash2 } from "react-icons/fi";
import { PerguntaAdminI } from "@/utils/types/perguntas";

interface ItemPerguntaProps {
  pergunta: PerguntaAdminI;
  perguntas: PerguntaAdminI[];
  setPerguntas: Dispatch<SetStateAction<PerguntaAdminI[]>>;
}

export default function ItemPergunta({ pergunta, perguntas, setPerguntas }: ItemPerguntaProps) {
  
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
          `${process.env.NEXT_PUBLIC_URL_API}/perguntas/${pergunta.id}`,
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
          throw new Error(errorData.error || "Falha na requisição de exclusão.");
        }

        setPerguntas(perguntas.filter((p) => p.id !== pergunta.id));
        resolve(pergunta.titulo);

      } catch (error) {
        reject(error instanceof Error ? error.message : "Não foi possível excluir a pergunta.");
      }
    });

    toast.promise(promise, {
      loading: `Excluindo pergunta "${pergunta.titulo}"...`,
      success: (titulo) => `Pergunta "${titulo}" excluída com sucesso!`,
      error: (err) => `Erro: ${err}`,
    });
  }

  return (
    <tr
      key={pergunta.id}
      className="bg-white border-b hover:bg-gray-50"
    >
      <td className="px-6 py-4 font-medium text-gray-900 max-w-sm truncate">
        <Link 
          href={`${process.env.NEXT_PUBLIC_URL_WEB}/disciplinas/${pergunta.disciplinaId}`} 
          target="_blank" 
          className="hover:text-blue-600 hover:underline"
          title={pergunta.titulo}
        >
          {pergunta.titulo}
        </Link>
      </td>
      <td className="px-6 py-4 text-gray-600">
        {pergunta.usuario?.nome || 'Usuário Deletado'}
      </td>
      <td className="px-6 py-4 text-gray-600">
        {new Date(pergunta.createdAt).toLocaleDateString('pt-BR')}
      </td>
      <td className="px-6 py-4 text-center">
        <button 
          onClick={handleExcluir} 
          className="p-2 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors"
          title={`Excluir pergunta`}
        >
          <FiTrash2 className="text-lg" />
        </button>
      </td>
    </tr>
  );
}