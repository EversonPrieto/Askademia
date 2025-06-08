'use client';

import { useState, useEffect } from 'react';
import styles from './styles.module.css'; 
import { OrangeCircleIcon, CommentIcon, StarIcon } from '@/components/Icons';

const API_URL = 'http://localhost:3004';

type UserType = {
  nome: string;
  // role?: string; // Futuramente, se adicionar 'role' no backend
};

type AnswerType = {
  id: number;
  descricao: string;
  usuario: UserType;
};

type QuestionType = {
  id: number;
  titulo: string;
  descricao: string;
  createdAt: string; 
  respostas: AnswerType[];
  usuario: UserType;
};


const Answer = ({ answer }: { answer: AnswerType }) => {
  return (
    <div className={styles.answerItem}>
      <div className={styles.answerMeta}>
        <OrangeCircleIcon />
        <span>{answer.usuario.nome}</span>
      </div>
      <div className={styles.answerBubble}>
        <span>{answer.descricao}</span>
        {/* Lógica de Estrela (simplificada por falta do 'role') */}
      </div>
    </div>
  );
};

const QuestionBlock = ({ item }: { item: QuestionType }) => (
  <div className={styles.questionBlock}>
    <div className={styles.questionBox}>
      <span>{item.titulo}</span>
      {item.respostas.length > 0 && (
        <div className={styles.responseCount}>
          <CommentIcon />
          <span>{item.respostas.length} Respostas</span>
        </div>
      )}
    </div>
    {item.respostas.length > 0 && (
      <div className={styles.answersList}>
        {item.respostas.map((answer) => (
          <Answer key={answer.id} answer={answer} />
        ))}
      </div>
    )}
  </div>
);

export default function PerguntasRespostasPage() {
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [newQuestionTitle, setNewQuestionTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/perguntas`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: QuestionType[] = await response.json();
      // Ordena as perguntas da mais nova para a mais antiga
      data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setQuestions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleAskQuestion = async () => {
    if (!newQuestionTitle.trim()) {
      alert('Por favor, escreva sua pergunta.');
      return;
    }
    const newQuestionData = {
      titulo: newQuestionTitle,
      descricao: newQuestionTitle,
      usuarioId: 25, // FIXO: Substituir pelo ID do usuário logado
    };

    try {
      const response = await fetch(`${API_URL}/perguntas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newQuestionData),
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar a pergunta.');
      }
      
      setNewQuestionTitle('');
      await fetchQuestions(); // Recarrega a lista para mostrar a nova pergunta

    } catch (err) {
      alert(err instanceof Error ? err.message : 'Não foi possível enviar a pergunta.');
    }
  };

  const renderContent = () => {
    if (loading) return <p>Carregando perguntas...</p>;
    if (error) return <p>Erro: {error}</p>;
    if (questions.length === 0) return <p>Ainda não há perguntas. Seja o primeiro a perguntar!</p>;

    return questions.map((item, index) => (
      <div key={item.id}>
        <QuestionBlock item={item} />
        {index < questions.length - 1 && <hr className={styles.divider} />}
      </div>
    ));
  };

  return (
    <>
      <main className={styles.container}>
        <div className={styles.questionInputWrapper}>
          <OrangeCircleIcon />
          <input
            type="text"
            className={styles.questionInput}
            placeholder="Qual é a sua dúvida?"
            value={newQuestionTitle}
            onChange={(e) => setNewQuestionTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
          />
          <button className={styles.askButton} onClick={handleAskQuestion}>
            Perguntar
          </button>
        </div>
        <hr className={styles.divider} />
        <h2 className={styles.sectionTitle}>Outros usuários já perguntaram....</h2>
        <div className={styles.qaFeed}>{renderContent()}</div>
      </main>
    </>
  );
}