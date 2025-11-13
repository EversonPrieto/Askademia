'use client'

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FiLoader } from "react-icons/fi";
import Link from "next/link";

interface DenunciaAdminI {
  id: number;
  motivo: string;
  justificativa: string | null;
  createdAt: string;
  denunciante: { nome: string };
  pergunta: { id: number; titulo: string; disciplinaId: number } | null;
  resposta: { id: number; descricao: string; pergunta: { disciplinaId: number } } | null;
}

export default function GerenciarDenunciasPage() {
  const [denuncias, setDenuncias] = useState<DenunciaAdminI[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDenuncias = async () => {
    setIsLoading(true);
    try {
      const token = Cookies.get("admin_logado_token");
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/denuncias`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Falha ao buscar denúncias.");
      const data = await response.json();
      setDenuncias(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDenuncias();
  }, []);

  const handleResolverDenuncia = async (id: number) => {
    const promise = () => new Promise(async (resolve, reject) => {
      const token = Cookies.get("admin_logado_token");
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/denuncias/${id}/status`, {
        method: 'PUT',
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: "RESOLVIDO" })
      });
      if (response.ok) {
        setDenuncias(denuncias.filter(d => d.id !== id));
        resolve("Denúncia marcada como resolvida!");
      } else {
        reject("Não foi possível atualizar o status.");
      }
    });
    toast.promise(promise, { loading: "Processando...", success: (msg) => String(msg), error: (err) => `Erro: ${err}` });
  };

  return (
    <div className='max-w-7xl mx-auto'>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Gerenciar Denúncias</h1>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="text-xs text-gray-600 uppercase bg-gray-100">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Motivo</th>
              <th scope="col" className="px-6 py-4 font-semibold">Conteúdo Denunciado</th>
              <th scope="col" className="px-6 py-4 font-semibold">Denunciado por</th>
              <th scope="col" className="px-6 py-4 font-semibold">Data</th>
              <th scope="col" className="px-6 py-4 font-semibold text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-16"><FiLoader className="animate-spin text-2xl mx-auto" /></td></tr>
            ) : denuncias.length > 0 ? (
              denuncias.map(d => {
                const content = d.pergunta ? d.pergunta.titulo : d.resposta!.descricao;
                const disciplinaId = d.pergunta ? d.pergunta.disciplinaId : d.resposta!.pergunta.disciplinaId;
                return (
                  <tr key={d.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-red-600">{d.motivo}</td>
                    <td className="px-6 py-4 max-w-sm truncate" title={content}>
                      <Link href={`${process.env.NEXT_PUBLIC_URL_WEB}/disciplinas/${disciplinaId}`} target="_blank" className="hover:underline text-blue-600">
                        {content}
                      </Link>
                      {d.justificativa && <p className="text-xs text-gray-500 mt-1"><i>&quot;{d.justificativa}&quot;</i></p>}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{d.denunciante.nome}</td>
                    <td className="px-6 py-4 text-gray-600">{new Date(d.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleResolverDenuncia(d.id)} className="font-medium text-green-600 hover:underline">Marcar como Resolvido</button>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr><td colSpan={5} className="text-center py-16 text-gray-500"><p className="font-medium text-lg">Nenhuma denúncia pendente.</p></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}