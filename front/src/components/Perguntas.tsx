'use client'

import { useAuth } from "@/contexts/AuthContext";
import { PerguntaI } from "@/utils/types/perguntas";
import { TipoUsuario } from "@/utils/types/usuarios";
import { useState } from "react";
import { toast } from "sonner";
import { OrangeCircleIcon, CommentIcon, AttachmentIcon } from "./Icons";
import { UserDisplay } from "@/app/disciplinas/[id]/page";
import { RespostaI } from "@/utils/types/respostas";


const AnswerItem = ({ answer, onAuthRequired, onImageClick }: { answer: RespostaI, onAuthRequired: () => void, onImageClick: (url: string) => void }) => {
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
      if (!response.ok) throw new Error('Não foi possível processar o like.');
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
      answer.usuario.tipo === 'MONITOR' ? 'monitor' : '';

  return (
    <div className="answerItem" key={answer.id}>
      <div className="answerMeta">
        <OrangeCircleIcon />
        <UserDisplay usuario={answer.usuario} />
      </div>
      <div className={`answerBubble ${bubbleClass}`}>
        <div className="answerContent">
          <span>{answer.descricao}</span>
          {answer.imagemUrl && (
            <button className="attachment-button" onClick={() => onImageClick(answer.imagemUrl!)}>
              <AttachmentIcon />
              Ver Anexo
            </button>
          )}
        </div>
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


export const QuestionBlock = ({ item, onReplyPosted, onAuthRequired, onImageClick }: { item: PerguntaI; onReplyPosted: () => void; onAuthRequired: () => void; onImageClick: (url: string) => void; }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [imagem, setImagem] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const sortedAnswers = [...item.respostas].sort((a, b) => {
    const likesA = a._count?.likes || 0;
    const likesB = b._count?.likes || 0;
    if (likesA !== likesB) return likesB - likesA;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  const findUserLikeOnQuestion = () => {
    if (!user || !item.likes) return undefined;
    return item.likes.find(like => like.usuarioId === user.id);
  };

  const [isQuestionLiked, setIsQuestionLiked] = useState(!!findUserLikeOnQuestion());
  const [questionLikeCount, setQuestionLikeCount] = useState(item._count?.likes || 0);
  const [isSubmittingQuestionLike, setIsSubmittingQuestionLike] = useState(false);

  const handleQuestionLikeToggle = async () => {
    if (!user) {
      onAuthRequired();
      return;
    }
    if (isSubmittingQuestionLike) return;

    setIsSubmittingQuestionLike(true);
    const method = isQuestionLiked ? 'DELETE' : 'POST';
    const originalLikedState = isQuestionLiked;
    const originalLikeCount = questionLikeCount;

    setIsQuestionLiked(!originalLikedState);
    setQuestionLikeCount((prev) => originalLikedState ? prev - 1 : prev + 1);

    try {
      // A URL agora aponta para o endpoint de likes de PERGUNTAS
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/perguntas/${item.id}/like`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id }),
      });
      if (!response.ok) throw new Error('Não foi possível curtir a pergunta.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ocorreu um erro.');
      setIsQuestionLiked(originalLikedState);
      setQuestionLikeCount(originalLikeCount);
    } finally {
      setIsSubmittingQuestionLike(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImagem(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleToggleReply = () => {
    if (!user) onAuthRequired();
    else setIsReplying(true);
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim() || !user) {
      toast.error('A descrição da resposta é obrigatória.');
      return;
    }
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('descricao', replyText);
    formData.append('perguntaId', String(item.id));
    formData.append('usuarioId', String(user.id));
    if (imagem) {
      formData.append('imagem', imagem);
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Erro ao enviar a resposta.');

      toast.success('Sua resposta foi enviada!');
      setReplyText('');
      setImagem(null);
      setPreview(null);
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
        <div className="questionContent">
          <span>{item.titulo}</span>
          {item.imagemUrl && (
            <button className="attachment-button" onClick={() => onImageClick(item.imagemUrl!)}>
              <AttachmentIcon />
              Ver Anexo
            </button>
          )}
          <div className="questionActions">
            <button
              onClick={handleQuestionLikeToggle}
              disabled={!user || isSubmittingQuestionLike}
              className={`likeButton ${isQuestionLiked ? 'liked' : ''}`}
              aria-label="Curtir Pergunta"
            >
              <img
                src={isQuestionLiked ? "/heart-fill.svg" : "/heart.svg"}
                alt="Ícone de coração"
                width="16px"
                height="16px"
              />
            </button>
            <span>{questionLikeCount}</span>
          </div>
        </div>
        {item.respostas.length > 0 && <div className="responseCount"><CommentIcon /><span>{item.respostas.length} Respostas</span></div>}
      </div>

      <div className="answersList">
        {sortedAnswers.map((answer) => (
          <AnswerItem
            key={answer.id}
            answer={answer}
            onAuthRequired={onAuthRequired}
            onImageClick={onImageClick}
          />
        ))}
      </div>

      <div className="replyAction">
        {!isReplying && <button className="replyToggleButton" onClick={handleToggleReply}>Responder</button>}
        {isReplying && user && (
          <div className="replyForm">
            <textarea
              className="replyTextarea"
              rows={3}
              placeholder="Escreva sua resposta aqui..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              disabled={isSubmitting}
            />
            {preview && (
              <div className="previewContainer">
                <img src={preview} alt="Pré-visualização da imagem" className="imagePreview" />
                <button onClick={() => { setImagem(null); setPreview(null); }} className="removeImageButton">&times;</button>
              </div>
            )}
            <div className="replyFormActions">
              <label htmlFor={`resposta-imagem-upload-${item.id}`} className="imageUploadButton" title="Anexar uma imagem">🖼️</label>
              <input
                id={`resposta-imagem-upload-${item.id}`}
                type="file"
                accept="image/png, image/jpeg, image/gif"
                onChange={handleImageChange}
                style={{ display: 'none' }}
                disabled={isSubmitting}
              />
              <button className="replySubmitButton" onClick={handleSubmitReply} disabled={isSubmitting}>{isSubmitting ? 'Enviando...' : 'Enviar Resposta'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};