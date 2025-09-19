'use client'

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FiLoader, FiTrash2, FiPlusCircle } from "react-icons/fi";
import { DisciplinaI } from "@/utils/types/disciplinas";

export default function GerenciarDisciplinasPage() {
  const [disciplinas, setDisciplinas] = useState<DisciplinaI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newDisciplinaName, setNewDisciplinaName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDisciplinas = async () => {
    setIsLoading(true);
    try {
      const token = Cookies.get("admin_logado_token");
      if (!token) throw new Error("Acesso negado.");

      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/disciplinas`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Falha ao buscar disciplinas.");
      
      const data = await response.json();
      setDisciplinas(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDisciplinas();
  }, []);
  const handleCreateDisciplina = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDisciplinaName.trim()) {
      toast.error("O nome da disciplina não pode ser vazio.");
      return;
    }
    
    setIsSubmitting(true);
    const promise = () => new Promise(async (resolve, reject) => {
      const token = Cookies.get("admin_logado_token");
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/disciplinas`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ nome: newDisciplinaName })
      });

      if (response.ok) {
        setNewDisciplinaName('');
        await fetchDisciplinas();
        resolve("Disciplina criada com sucesso!");
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Não foi possível criar a disciplina.");
      }
    });

    toast.promise(promise, {
      loading: "Criando disciplina...",
      success: (message) => String(message),
      error: (err) => `Erro: ${err}`,
      finally: () => setIsSubmitting(false)
    });
  };
  const handleDeleteDisciplina = async (id: number, nome: string) => {
    if (!window.confirm(`Tem certeza que deseja excluir a disciplina "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }

    const promise = () => new Promise(async (resolve, reject) => {
      const token = Cookies.get("admin_logado_token");
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/disciplinas/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        setDisciplinas(disciplinas.filter(d => d.id !== id));
        resolve(`Disciplina "${nome}" excluída!`);
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Não foi possível excluir. Verifique se ela não está em uso.");
      }
    });

    toast.promise(promise, {
      loading: "Excluindo disciplina...",
      success: (message) => String(message),
      error: (err) => `Erro: ${err}`,
    });
  };

  return (
    <div className='max-w-4xl mx-auto'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className="text-3xl font-bold text-gray-800">
          Gerenciar Disciplinas
        </h1>
      </div>
      <form onSubmit={handleCreateDisciplina} className="mb-8 p-2 bg-white border border-gray-300 rounded-lg flex items-center gap-4">
        <input
          type="text"
          className="flex-grow p-2 border border-gray-300 rounded-lg text-black"
          placeholder="Nome da nova disciplina"
          value={newDisciplinaName}
          onChange={(e) => setNewDisciplinaName(e.target.value)}
          disabled={isSubmitting}
        />
        <button type="submit" className="flex items-center gap-2 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50" disabled={isSubmitting}>
          <FiPlusCircle />
          {isSubmitting ? "Adicionando..." : "Adicionar"}
        </button>
      </form>
      
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="text-xs text-gray-600 uppercase bg-gray-100">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Nome da Disciplina</th>
              <th scope="col" className="px-6 py-4 font-semibold text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={2} className="text-center py-16">
                  <FiLoader className="animate-spin text-2xl mx-auto" />
                </td>
              </tr>
            ) : disciplinas.length > 0 ? (
              disciplinas.map(disciplina => (
                <tr key={disciplina.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {disciplina.nome}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleDeleteDisciplina(disciplina.id, disciplina.nome)} 
                      className="p-2 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                      title={`Excluir ${disciplina.nome}`}
                    >
                      <FiTrash2 className="text-lg" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="text-center py-16 text-gray-500">
                  <p className="font-medium text-lg">Nenhuma disciplina cadastrada.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}