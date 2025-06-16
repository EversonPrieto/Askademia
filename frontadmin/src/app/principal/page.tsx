'use client'

import { useEffect, useState } from "react";
import Link from 'next/link';
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FiUsers, FiHelpCircle, FiMessageSquare, FiArrowRight } from "react-icons/fi";
import { PerguntaI } from "@/utils/types/perguntas"; 

interface Stats {
  userCount: number;
  questionCount: number;
  answerCount: number;
}

const StatCard = ({ title, value, icon, isLoading, href }: { title: string, value: number, icon: React.ReactNode, isLoading: boolean, href: string }) => (
  <Link href={href} className="group block">
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-5 transition-all duration-300 hover:shadow-lg hover:border-blue-500 transform hover:-translate-y-1">
      <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-4 rounded-lg text-white shadow-lg">
        {icon}
      </div>
      <div>
        <h3 className="text-gray-500 font-medium">{title}</h3>
        {isLoading ? (
          <div className="h-8 w-16 bg-gray-200 rounded-md animate-pulse mt-1"></div>
        ) : (
          <p className="text-3xl font-bold text-gray-800">{value}</p>
        )}
      </div>
      <FiArrowRight className="ml-auto text-gray-300 group-hover:text-blue-500 transition-colors" />
    </div>
  </Link>
);


export default function PrincipalPage() {
  const [stats, setStats] = useState<Stats>({ userCount: 0, questionCount: 0, answerCount: 0 });
  const [recentQuestions, setRecentQuestions] = useState<PerguntaI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const adminNome = Cookies.get("admin_logado_nome");

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const token = Cookies.get("admin_logado_token");
        if (!token) {
          toast.error("Acesso negado. Faça login.");
          return;
        }
        
        const headers = { "Authorization": `Bearer ${token}` };

        const [userResponse, questionResponse, answerResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_URL_API}/perguntas`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas`, { headers }),
        ]);

        if (!userResponse.ok || !questionResponse.ok || !answerResponse.ok) {
          throw new Error("Falha ao buscar os dados do dashboard.");
        }

        const users = await userResponse.json();
        const questions = await questionResponse.json();
        const answers = await answerResponse.json();

        setStats({
          userCount: users.length,
          questionCount: questions.length,
          answerCount: answers.length,
        });
        // Pega as 5 perguntas mais recentes, assumindo que a API as retorna em ordem cronológica inversa
        setRecentQuestions(questions.slice(0, 5));

      } catch (error: any) {
        toast.error(error.message || "Não foi possível carregar os dados.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    // Fundo da página principal com um tom de cinza claro
    <div className="bg-gray-50 min-h-full">
      <div className="container mx-auto px-4 py-24 sm:py-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-gray-800">
              Bem-vindo de volta, <span className="text-blue-600">{adminNome || 'Admin'}</span>!
            </h1>
            <p className="text-lg text-gray-500 mt-1">Aqui está um resumo da atividade no Askademia.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <StatCard title="Total de Usuários" value={stats.userCount} icon={<FiUsers size={28} />} isLoading={isLoading} href="/principal/usuarios" />
            <StatCard title="Total de Perguntas" value={stats.questionCount} icon={<FiHelpCircle size={28} />} isLoading={isLoading} href="/principal/perguntas" />
            <StatCard title="Total de Respostas" value={stats.answerCount} icon={<FiMessageSquare size={28} />} isLoading={isLoading} href="/principal/respostas" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Atividade Recente</h2>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <ul className="divide-y divide-gray-200">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <li key={i} className="py-4 px-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mt-2 animate-pulse"></div>
                    </li>
                  ))
                ) : recentQuestions.length > 0 ? (
                  recentQuestions.map(q => (
                    <li key={q.id} className="py-4 px-2 hover:bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0 text-blue-500">
                          <FiHelpCircle size={24} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{q.titulo}</p>
                          <p className="text-sm text-gray-500 truncate">
                            Perguntado por {q.usuario?.nome || 'Usuário desconhecido'} em {new Date(q.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="text-center py-8 text-gray-500">Nenhuma pergunta recente para mostrar.</p>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}