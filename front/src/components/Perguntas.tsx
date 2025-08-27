'use client';

import { useAuth } from "@/contexts/AuthContext";
import { PerguntaI } from "@/utils/types/perguntas"; // Certifique-se que RespostaI está exportada aqui
import { TipoUsuario } from "@/utils/types/usuarios";
import { useState } from "react";
import { toast } from "sonner";
// Crie um ícone de "Like" no seu arquivo de ícones
import { OrangeCircleIcon, CommentIcon } from "./Icons";
import { UserDisplay } from "@/app/disciplinas/[id]/page";
import { RespostaI } from "@/utils/types/respostas";

// --- NOVO SUB-COMPONENTE PARA CADA RESPOSTA ---
const AnswerItem = ({ answer, onAuthRequired, onActionCompleted }: { answer: RespostaI, onAuthRequired: () => void, onActionCompleted: () => void }) => {
  const { user } = useAuth();
  
  // Função auxiliar para encontrar o like do usuário atual
  const findUserLike = () => {
    if (!user || !answer.likes) return undefined;

    return answer.likes.find(like => like.usuarioId === user.id);
  };

  // O estado inicial é definido verificando se o like foi encontrado.
  // A conversão para booleano (!!) garante que o estado seja true/false.
  const [isLiked, setIsLiked] = useState(!!findUserLike());
  const [likeCount, setLikeCount] = useState(answer._count?.likes || 0);
  const [isSubmittingLike, setIsSubmittingLike] = useState(false);

  const handleLikeToggle = async () => {
    if (!user) {
      onAuthRequired();
      return;
    }
    if (isSubmittingLike) return;

    setIsSubmittingLike(true);

    const method = isLiked ? 'DELETE' : 'POST';
    const originalLikedState = isLiked;
    const originalLikeCount = likeCount;
    setIsLiked(!originalLikedState);
    setLikeCount((prev: number) => originalLikedState ? prev - 1 : prev + 1);
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas/${answer.id}/like`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id }),
      });

      if (!response.ok) {
        throw new Error('Não foi possível processar o like.');
      }
      
      // Sincroniza o estado com o backend após o sucesso
      onActionCompleted();

    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ocorreu um erro.');
      // Reverte a UI em caso de erro na API
      setIsLiked(originalLikedState);
      setLikeCount(originalLikeCount);
    } finally {
      setIsSubmittingLike(false);
    }
  };
  
  return (
    <div className="answerItem" key={answer.id}>
      <div className="answerMeta">
        <OrangeCircleIcon />
        <UserDisplay usuario={answer.usuario} />
      </div>
      <div className="answerBubble">
        <span>{answer.descricao}</span>
        <div className="answerActions">
          <button 
            onClick={handleLikeToggle} 
            disabled={!user || isSubmittingLike} 
            className={`likeButton ${isLiked ? 'liked' : ''}`}
            aria-label="Curtir"
          >
            <img 
              src={isLiked ? "/heart-fill.svg" : "/heart.svg"} 
              alt="Ícone de coração" 
              width="16" 
              height="16"
            />
          </button>
          <span>{likeCount}</span>
        </div>
      </div>
    </div>
  );
};


// --- COMPONENTE PRINCIPAL ATUALIZADO ---
export const QuestionBlock = ({ item, onReplyPosted, onAuthRequired }: { item: PerguntaI; onReplyPosted: () => void; onAuthRequired: () => void; }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const rolePriority: Record<TipoUsuario, number> = { PROFESSOR: 3, MONITOR: 2, ALUNO: 1 };
  const sortedAnswers = [...item.respostas].sort((a, b) => {
    // Ordena por likes primeiro, depois por tipo de usuário
    const likesA = a._count?.likes || 0;
    const likesB = b._count?.likes || 0;
    if (likesA !== likesB) return likesB - likesA;

    const priorityA = rolePriority[a.usuario.tipo] || 1;
    const priorityB = rolePriority[b.usuario.tipo] || 1;
    if (priorityA !== priorityB) return priorityB - priorityA;
    
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleToggleReply = () => {
    if (!user) onAuthRequired();
    else setIsReplying(true);
  };

  const handleSubmitReply = async () => {
    // ... (nenhuma mudança nesta função)
    if (!replyText.trim() || !user) return;
    setIsSubmitting(true);
    const replyData = { descricao: replyText, perguntaId: item.id, usuarioId: user.id };
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(replyData),
      });

      if (!response.ok) throw new Error('Erro ao enviar a resposta.');
      
      toast.success('Sua resposta foi enviada!');
      setReplyText('');
      setIsReplying(false);
      onReplyPosted();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível enviar a resposta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="questionBlock">
      <div className="questionMeta">
        <OrangeCircleIcon />
        <UserDisplay usuario={item.usuario} />
      </div>

      <div className="questionBox">
        <span>{item.titulo}</span>
        {item.respostas.length > 0 && <div className="responseCount"><CommentIcon /><span>{item.respostas.length} Respostas</span></div>}
      </div>
      
      <div className="answersList">
        {sortedAnswers.map((answer) => (
          // Usando o novo componente para cada resposta
          <AnswerItem 
            key={answer.id}
            answer={answer}
            onAuthRequired={onAuthRequired}
            onActionCompleted={onReplyPosted} // Reutilizando a função que já busca os dados novamente
          />
        ))}
      </div>
      
      <div className="replyAction">
        {!isReplying && <button className="replyToggleButton" onClick={handleToggleReply}>Responder</button>}
        {isReplying && user && <div className="replyForm"><textarea className="replyTextarea" rows={3} placeholder="Escreva sua resposta aqui..." value={replyText} onChange={(e) => setReplyText(e.target.value)} disabled={isSubmitting} /><button className="replySubmitButton" onClick={handleSubmitReply} disabled={isSubmitting}>{isSubmitting ? 'Enviando...' : 'Enviar Resposta'}</button></div>}
      </div>
    </div>
  );
};