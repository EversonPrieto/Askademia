'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { PerguntaI } from '@/utils/types/perguntas';
import { toast } from 'sonner';
import '@/styles/perfil.css';

interface MinhaPergunta extends PerguntaI {
  disciplina: { nome: string };
  disciplinaId: number;
  _count: { respostas: number };
}

const capitalize = (s: string) => {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

export default function PerfilPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  
  const [minhasPerguntas, setMinhasPerguntas] = useState<MinhaPergunta[]>([]);
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading) {
      if (!user) {
        toast.error("Você precisa estar logado para ver esta página.");
        router.replace('/login');
      } else {
        const fetchMinhasPerguntas = async () => {
          setIsQuestionsLoading(true);
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/${user.id}/perguntas`);
            if (!response.ok) throw new Error('Não foi possível carregar suas perguntas.');
            
            const data = await response.json();
            setMinhasPerguntas(data);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro desconhecido ao buscar perguntas.");
          } finally {
            setIsQuestionsLoading(false);
          }
        };
        fetchMinhasPerguntas();
      }
    }
  }, [user, isAuthLoading, router]);

  if (isAuthLoading || !user) {
    return (
      <main className="perfil-container" style={{ textAlign: 'center' }}>
        <p>Carregando perfil...</p>
      </main>
    );
  }

  const badgeClass = user.tipo.toLowerCase();

  return (
    <main className="perfil-container">
      <header className="perfil-header">
        <h1 className="perfil-title">Meu Perfil</h1>
      </header>

      <section className="perfil-card">
        <div className="perfil-card-info">
          <div className="perfil-avatar">
            {user.nome.charAt(0).toUpperCase()}
          </div>
          <div className="perfil-details">
            <h2 className="nome">{user.nome}</h2>
            <p className="email">{user.email}</p>

            <span className={`perfil-tipo ${user.tipo.toLowerCase()}`}>
              {user.tipo.toLowerCase()}
            </span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="perfil-section-title">Minhas Perguntas</h2>
        {isQuestionsLoading ? (
          <p>Carregando suas perguntas...</p>
        ) : minhasPerguntas.length > 0 ? (
          <ul className="minhas-perguntas-lista">
            {minhasPerguntas.map(pergunta => (
              <li key={pergunta.id}>
                <Link href={`/disciplinas/${pergunta.disciplinaId}`} className="pergunta-item-link">
                  <h3 className="pergunta-item-header">{pergunta.titulo}</h3>
                  <div className="pergunta-item-meta">
                    <span>Na disciplina: <strong>{pergunta.disciplina.nome}</strong></span>
                    <span>Respostas: <strong>{pergunta._count.respostas}</strong></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>Você ainda não fez nenhuma pergunta.</p>
        )}
      </section>
    </main>
  );
}