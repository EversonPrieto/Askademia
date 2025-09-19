'use client'

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FiLoader } from "react-icons/fi";
import { RespostaAdminI } from "@/utils/types/respostas";
import { DisciplinaI } from "@/utils/types/disciplinas";
import ItemResposta from "@/components/ItemResposta";

export default function GerenciarRespostasPage() {
  const [respostas, setRespostas] = useState<RespostaAdminI[]>([]);
  const [disciplinas, setDisciplinas] = useState<DisciplinaI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDisciplina, setSelectedDisciplina] = useState('todas');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const token = Cookies.get("admin_logado_token");
        if (!token) {
          toast.error("Acesso negado.");
          return;
        }

        const headers = { "Authorization": `Bearer ${token}` };

        const [respostasRes, disciplinasRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_URL_API}/disciplinas`, { headers }),
        ]);

        if (!respostasRes.ok || !disciplinasRes.ok) {
          throw new Error("Falha ao buscar dados.");
        }

        const respostasData = await respostasRes.json();
        const disciplinasData = await disciplinasRes.json();
        
        setRespostas(respostasData);
        setDisciplinas(disciplinasData);

      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível conectar ao servidor.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredRespostas = respostas
    .filter(r => {
      const disciplinaMatch = selectedDisciplina === 'todas' || r.pergunta.disciplinaId === Number(selectedDisciplina);
      const searchMatch = r.descricao.toLowerCase().includes(searchTerm.toLowerCase());
      return disciplinaMatch && searchMatch;
    });

  return (
    <div className='max-w-7xl mx-auto'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className="text-3xl font-bold text-gray-800">
          Gerenciar Respostas
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 bg-white p-2 rounded-xl shadow-sm text-black">
        <input
          type="text"
          className="w-full p-2 border border-gray-300 rounded-lg md:col-span-2"
          placeholder="Buscar pelo conteúdo da resposta..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="w-full p-2 border border-gray-300 rounded-lg"
          value={selectedDisciplina}
          onChange={(e) => setSelectedDisciplina(e.target.value)}
        >
          <option value="todas">Todas as Disciplinas</option>
          {disciplinas.map(d => (
            <option key={d.id} value={d.id}>{d.nome}</option>
          ))}
        </select>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="text-xs text-gray-600 uppercase bg-gray-100">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Conteúdo da Resposta</th>
              <th scope="col" className="px-6 py-4 font-semibold">Autor</th>
              <th scope="col" className="px-6 py-4 font-semibold">Pergunta Relacionada</th>
              <th scope="col" className="px-6 py-4 font-semibold">Data</th>
              <th scope="col" className="px-6 py-4 font-semibold text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="text-center py-16">
                  <div className="flex justify-center items-center gap-3 text-gray-500">
                    <FiLoader className="animate-spin text-2xl" />
                    <span className="text-lg">Carregando respostas...</span>
                  </div>
                </td>
              </tr>
            ) : filteredRespostas.length > 0 ? (
              filteredRespostas.map(resposta => (
                <ItemResposta
                  key={resposta.id}
                  resposta={resposta}
                  respostas={respostas}
                  setRespostas={setRespostas}
                />
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-16 text-gray-500">
                  <p className="font-medium text-lg">
                    {searchTerm || selectedDisciplina !== 'todas'
                      ? `Nenhuma resposta encontrada para os filtros aplicados.`
                      : "Nenhuma resposta encontrada."
                    }
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}