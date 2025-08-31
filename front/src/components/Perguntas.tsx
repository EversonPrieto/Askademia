'use client'

import { useAuth } from "@/contexts/AuthContext";
import { PerguntaI } from "@/utils/types/perguntas";
import { TipoUsuario } from "@/utils/types/usuarios";
import { useState } from "react";
import { toast } from "sonner";
import { OrangeCircleIcon, CommentIcon } from "./Icons";
import { UserDisplay } from "@/app/disciplinas/[id]/page";
import { RespostaI } from "@/utils/types/respostas";

const AnswerItem = ({ answer, onAuthRequired, onActionCompleted }: { answer: RespostaI, onAuthRequired: () => void, onActionCompleted: () => void }) => {
  const { user } = useAuth();
  
  const findUserLike = () => {
    if (!user || !answer.likes) return undefined;
    return answer.likes.find(like => like.usuarioId === user.id);
  };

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
    setLikeCount((prev) => originalLikedState ? prev - 1 : prev + 1);
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas/${answer.id}/like`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id }),
      });

      if (!response.ok) {
        throw new Error('Não foi possível processar o like.');
      }
      
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ocorreu um erro.');
      setIsLiked(originalLikedState);
      setLikeCount(originalLikeCount);
    } finally {
      setIsSubmittingLike(false);
    }
  };
  
  const bubbleClass = 
    answer.usuario.tipo === 'PROFESSOR' ? 'professor' :
    answer.usuario.tipo === 'MONITOR' ? 'monitor' :
    '';

  return (
    <div className="answerItem" key={answer.id}>
      <div className="answerMeta">
        <OrangeCircleIcon />
        <UserDisplay usuario={answer.usuario} />
      </div>
      <div className={`answerBubble ${bubbleClass}`}>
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

export const QuestionBlock = ({ item, onReplyPosted, onAuthRequired }: { item: PerguntaI; onReplyPosted: () => void; onAuthRequired: () => void; }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const sortedAnswers = [...item.respostas].sort((a, b) => {
    const likesA = a._count?.likes || 0;
    const likesB = b._count?.likes || 0;
    if (likesA !== likesB) {
      return likesB - likesA;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  const handleToggleReply = () => {
    if (!user) onAuthRequired();
    else setIsReplying(true);
  };

  const handleSubmitReply = async () => {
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
          <AnswerItem 
            key={answer.id}
            answer={answer}
            onAuthRequired={onAuthRequired}
            onActionCompleted={onReplyPosted}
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