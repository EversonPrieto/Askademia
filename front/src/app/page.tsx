'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { OrangeCircleIcon, CommentIcon } from '@/components/Icons';
import '../styles/home.css';

const API_URL = 'http://localhost:3004';

type UserType = { nome: string; };
type AnswerType = { id: number; descricao: string; usuario: UserType; };
type QuestionType = { id: number; titulo: string; descricao: string; createdAt: string; respostas: AnswerType[]; usuario: UserType; };

const Answer = ({ answer }: { answer: AnswerType }) => (
  <div className="answerItem">
    <div className="answerMeta">
      <OrangeCircleIcon />
      <span>{answer.usuario.nome}</span>
    </div>
    <div className="answerBubble">
      <span>{answer.descricao}</span>
    </div>
  </div>
);

type QuestionBlockProps = {
  item: QuestionType;
  onPostReply: (questionId: number, descricao: string) => Promise<void>;
};
const QuestionBlock = ({ item, onPostReply }: QuestionBlockProps) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');

  const handleSubmitReply = async () => {
    if (!replyText.trim()) {
      alert('Por favor, escreva uma resposta.');
      return;
    }
    await onPostReply(item.id, replyText);
    setReplyText('');
    setIsReplying(false);
  };
  
  return (
    <div className="questionBlock">
      <div className="questionBox">
        <span>{item.titulo}</span>
        {item.respostas.length > 0 && (
          <div className="responseCount">
            <CommentIcon />
            <span>{item.respostas.length} Respostas</span>
          </div>
        )}
      </div>
      {item.respostas.length > 0 && (
        <div className="answersList">
          {item.respostas.map((answer) => (
            <Answer key={answer.id} answer={answer} />
          ))}
        </div>
      )}
      <div className="replyAction">
        {isReplying ? (
          <div className="replyForm">
            <textarea
              className="replyTextarea"
              rows={3}
              placeholder="Escreva sua resposta aqui..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <button className="replySubmitButton" onClick={handleSubmitReply}>
              Enviar Resposta
            </button>
          </div>
        ) : (
          <button className="replyToggleButton" onClick={() => setIsReplying(true)}>
            Responder
          </button>
        )}
      </div>
    </div>
  );
};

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
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: QuestionType[] = await response.json();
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
    if (!newQuestionTitle.trim()) return alert('Por favor, escreva sua pergunta.');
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
      if (!response.ok) throw new Error('Erro ao enviar a pergunta.');
      setNewQuestionTitle('');
      await fetchQuestions();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Não foi possível enviar a pergunta.');
    }
  };
  
  const handlePostReply = async (questionId: number, descricao: string) => {
    const replyData = {
      descricao,
      perguntaId: questionId,
      usuarioId: 25, // FIXO: Substituir pelo ID do usuário logado
    };
    try {
      const response = await fetch(`${API_URL}/respostas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(replyData),
      });
      if (!response.ok) throw new Error('Erro ao enviar a resposta.');
      await fetchQuestions();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Não foi possível enviar a resposta.');
    }
  };

  const renderContent = () => {
    if (loading) return <p>Carregando perguntas...</p>;
    if (error) return <p>Erro: {error}</p>;
    if (questions.length === 0) return <p>Ainda não há perguntas. Seja o primeiro a perguntar!</p>;

    return questions.map((item, index) => (
      <div key={item.id}>
        <QuestionBlock item={item} onPostReply={handlePostReply} />
        {index < questions.length - 1 && <hr className="divider" />}
      </div>
    ));
  };

  return (
    <>
      <main className="container">
        <div className="questionInputWrapper">
          <OrangeCircleIcon />
          <input
            type="text"
            className="questionInput"
            placeholder="Qual é a sua dúvida?"
            value={newQuestionTitle}
            onChange={(e) => setNewQuestionTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
          />
          <button className="askButton" onClick={handleAskQuestion}>
            Perguntar
          </button>
        </div>
        <hr className="divider" />
        <h2 className="sectionTitle">Outros usuários já perguntaram....</h2>
        <div className="qaFeed">{renderContent()}</div>
      </main>
    </>
  );
}