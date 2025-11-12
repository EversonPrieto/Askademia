'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { PerguntaI } from '@/utils/types/perguntas';
import { RespostaI } from '@/utils/types/respostas'; 
import { toast } from 'sonner';
// import '@/styles/perfil.css';

interface MinhaPergunta extends PerguntaI {
  disciplinaId: number;
  disciplina: { nome: string };
  _count: { respostas: number; likes: number };
}

export default function PerfilPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [minhasPerguntas, setMinhasPerguntas] = useState<MinhaPergunta[]>([]);
  const [minhasRespostas, setMinhasRespostas] = useState<RespostaI[]>([]);
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isAuthLoading) {
      if (!user) {
        router.replace('/login');
      } else {
        const fetchData = async () => {
          setIsQuestionsLoading(true);
          try {
            // Usamos Promise.all para buscar perguntas e respostas ao mesmo tempo
            const [perguntasRes, respostasRes] = await Promise.all([
              fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/${user.id}/perguntas`),
              fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/${user.id}/respostas`)
            ]);

            if (!perguntasRes.ok || !respostasRes.ok) throw new Error('Não foi possível carregar os dados do perfil.');

            const perguntasData = await perguntasRes.json();
            const respostasData = await respostasRes.json();

            setMinhasPerguntas(perguntasData);
            setMinhasRespostas(respostasData);

          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro desconhecido ao buscar dados.");
          } finally {
            setIsQuestionsLoading(false);
          }
        };
        fetchData();
      }
    }
  }, [user, isAuthLoading, router]);


  const filteredPerguntas = minhasPerguntas.filter(pergunta =>
    pergunta.titulo.toLowerCase().includes(searchTerm.toLowerCase())
  );
  if (isAuthLoading || !user) {
    return (
      <main className="perfil-container">
        <p className="perfil-loading">Carregando perfil...</p>
      </main>
    );
  }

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
        <div className="perfil-stats">
          <div className="stat-item">
            <span className="stat-value">{minhasPerguntas.length}</span>
            <span className="stat-label">Perguntas</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{minhasRespostas.length}</span>
            <span className="stat-label">Respostas</span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="perfil-section-title">Minhas Perguntas</h2>

        <div className="search-container-perfil">
          <input
            type="text"
            className="search-input-perfil"
            placeholder="Buscar perguntas feitas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {isQuestionsLoading ? (
          <div className="perfil-loading">Carregando suas perguntas...</div>
        ) : filteredPerguntas.length > 0 ? (
          <ul className="minhas-perguntas-lista">
            {filteredPerguntas.map(pergunta => (
              <li key={pergunta.id}>
                <Link href={`/disciplinas/${pergunta.disciplinaId}`} className="pergunta-item-link">
                  <h3 className="pergunta-item-header">{pergunta.titulo}</h3>
                  <div className="pergunta-item-meta">
                    <span>Na disciplina: <strong>{pergunta.disciplina.nome}</strong></span>
                    <span>Respostas: <strong>{pergunta._count.respostas}</strong></span>
                    <span>Likes: <strong>{pergunta._count.likes}</strong></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {searchTerm
              ? `Nenhuma pergunta encontrada para "${searchTerm}".`
              : "Você ainda não fez nenhuma pergunta."
            }
          </p>
        )}
      </section>
    </main>
  );
}