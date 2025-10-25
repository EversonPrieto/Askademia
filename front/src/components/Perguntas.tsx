'use client'

import { useAuth } from "@/contexts/AuthContext";
import { PerguntaI } from "@/utils/types/perguntas";
import { TipoUsuario } from "@/utils/types/usuarios";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { OrangeCircleIcon, CommentIcon } from "./Icons";
import { FiEdit, FiTrash2, FiFlag } from "react-icons/fi";
import { UserDisplay } from "@/app/disciplinas/[id]/page";
import { RespostaI } from "@/utils/types/respostas";

const AnswerItem = ({ answer, onAuthRequired, onImageClick, onActionCompleted, onReport }: { answer: RespostaI, onAuthRequired: () => void, onImageClick: (url: string) => void, onActionCompleted: () => void, onReport: (type: 'resposta', id: number) => void }) => {
  const { user } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(answer.descricao);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  
  const findUserLike = () => {
    if (!user || !answer.likes) return undefined;
    return answer.likes.find(like => like.usuarioId === user.id);
  };

  const [isLiked, setIsLiked] = useState(!!findUserLike());
  const [likeCount, setLikeCount] = useState(answer._count?.likes || 0);
  const [isSubmittingLike, setIsSubmittingLike] = useState(false);

  useEffect(() => {
    setIsLiked(!!findUserLike());
    setLikeCount(answer._count?.likes || 0);
  }, [answer.likes, answer._count?.likes, user]);

  const handleEdit = async () => {
    if (!user || !editedText.trim()) return;
    setIsSubmittingEdit(true);
    const promise = () => new Promise(async (resolve, reject) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas/${answer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id, descricao: editedText })
      });
      if (response.ok) {
        resolve("Resposta atualizada!");
        onActionCompleted();
        setIsEditing(false);
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Você não tem permissão para editar esta resposta.");
      }
    });
    toast.promise(promise, { loading: "Salvando...", success: (msg) => String(msg), error: (err) => `Erro: ${err}`, finally: () => setIsSubmittingEdit(false) });
  };

  const handleDelete = async () => {
    if (!user || !window.confirm("Tem certeza que deseja excluir esta resposta?")) return;
    const promise = () => new Promise(async (resolve, reject) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas/${answer.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id, usuarioTipo: user.tipo })
      });
      if (response.ok) {
        resolve("Resposta excluída!");
        onActionCompleted();
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Não foi possível excluir a resposta.");
      }
    });
    toast.promise(promise, { loading: "Excluindo...", success: (msg) => String(msg), error: (err) => `Erro: ${err}` });
  };
  
  const handleLikeToggle = async () => {
    if (!user) { onAuthRequired(); return; }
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
  
  const canDelete = user && (user.id === answer.usuario.id || user.tipo === 'PROFESSOR');

  return (
    <div className="answerItem" key={answer.id}>
      <div className="answerMeta">
        <OrangeCircleIcon />
        <UserDisplay usuario={answer.usuario} />
        <div className="owner-actions">
          {user && user.id === answer.usuario.id && !isEditing && (
            <button title="Editar resposta" onClick={() => setIsEditing(true)} className="action-button edit-button"><FiEdit size={14} /></button>
          )}
          {canDelete && !isEditing && (
            <button title="Excluir resposta" onClick={handleDelete} className="action-button delete-button"><FiTrash2 size={14} /></button>
          )}
          {user && user.id !== answer.usuario.id && (
            <button title="Denunciar resposta" onClick={() => onReport('resposta', answer.id)} className="action-button report-button"><FiFlag size={14} /></button>
          )}
        </div>
      </div>
      <div className={`answerBubble ${bubbleClass}`}>
        {isEditing ? (
          <div className="edit-form">
            <textarea 
              className="edit-textarea" 
              value={editedText} 
              onChange={(e) => setEditedText(e.target.value)} 
              rows={3} 
              disabled={isSubmittingEdit} 
            />
            <div className="edit-actions">
              <button 
                onClick={() => { setIsEditing(false); setEditedText(answer.descricao); }} 
                className="edit-button cancel" 
                disabled={isSubmittingEdit}
              >
                Cancelar
              </button>
              <button 
                onClick={handleEdit} 
                className="edit-button save" 
                disabled={isSubmittingEdit}
              >
                {isSubmittingEdit ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        ) : (
          <div className="answerContent">
            <span>{answer.descricao}</span>
            {answer.imagemUrl && (
              <button 
                className="attachment-btn" 
                onClick={() => onImageClick(answer.imagemUrl!)}
              >
                <i className="fas fa-paperclip"></i>Ver Anexo
              </button>
            )}
            <div className="answerActions">
              <button 
                onClick={handleLikeToggle} 
                disabled={!user || isSubmittingLike} 
                className={`likeButton ${isLiked ? 'liked' : ''}`}
                data-count={likeCount}
                aria-label={isLiked ? "Remover curtida" : "Curtir"}
              >
                <img 
                  src={isLiked ? "/heart-fill.svg" : "/heart.svg"} 
                  alt="Ícone de coração" 
                  width="18" 
                  height="18"
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const QuestionBlock = ({ item, onReplyPosted, onAuthRequired, onImageClick, onReport }: { item: PerguntaI; onReplyPosted: () => void; onAuthRequired: () => void; onImageClick: (url: string) => void; onReport: (type: 'pergunta' | 'resposta', id: number) => void; }) => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(item.titulo);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [imagem, setImagem] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);

  const sortedAnswers = [...item.respostas].sort((a, b) => {
    const likesA = a._count?.likes || 0;
    const likesB = b._count?.likes || 0;
    if (likesA !== likesB) return likesB - likesA;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
  
  const answersToShow = showAllAnswers ? sortedAnswers : sortedAnswers.slice(0, 3);
  
  const findUserLikeOnQuestion = () => {
    if (!user || !item.likes) return undefined;
    return item.likes.find(like => like.usuarioId === user.id);
  };

  const [isQuestionLiked, setIsQuestionLiked] = useState(false);
  const [questionLikeCount, setQuestionLikeCount] = useState(item._count?.likes || 0);
  const [isSubmittingQuestionLike, setIsSubmittingQuestionLike] = useState(false);
  
  useEffect(() => {
    setIsQuestionLiked(!!findUserLikeOnQuestion());
    setQuestionLikeCount(item._count?.likes || 0);
  }, [item.likes, item._count?.likes, user]);

  const handleQuestionLikeToggle = async () => {
    if (!user) { onAuthRequired(); return; }
    if (isSubmittingQuestionLike) return;
    setIsSubmittingQuestionLike(true);
    const method = isQuestionLiked ? 'DELETE' : 'POST';
    const originalLikedState = isQuestionLiked;
    const originalLikeCount = questionLikeCount;
    setIsQuestionLiked(!originalLikedState);
    setQuestionLikeCount((prev) => originalLikedState ? prev - 1 : prev + 1);
    try {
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

  const handleEditQuestion = async () => {
    if (!user || !editedTitle.trim()) return;
    setIsSubmittingEdit(true);
    const promise = () => new Promise(async (resolve, reject) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/perguntas/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id, titulo: editedTitle, descricao: item.descricao || "" })
      });
      if (response.ok) {
        resolve("Pergunta atualizada!");
        onReplyPosted();
        setIsEditing(false);
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Você não tem permissão para editar esta pergunta.");
      }
    });
    toast.promise(promise, { loading: "Salvando...", success: (msg) => String(msg), error: (err) => `Erro: ${err}`, finally: () => setIsSubmittingEdit(false) });
  };

  const handleDeleteQuestion = async () => {
    if (!user || !window.confirm("Tem certeza que deseja excluir esta pergunta? Todas as respostas também serão removidas.")) return;
    const promise = () => new Promise(async (resolve, reject) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/perguntas/${item.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: user.id, usuarioTipo: user.tipo })
      });
      if (response.ok) {
        resolve("Pergunta excluída!");
        onReplyPosted();
      } else {
        const errorData = await response.json();
        reject(errorData.error || "Você não tem permissão para excluir esta pergunta.");
      }
    });
    toast.promise(promise, { loading: "Excluindo...", success: (msg) => String(msg), error: (err) => `Erro: ${err}` });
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
    setIsSubmittingReply(true);
    const formData = new FormData();
    formData.append('descricao', replyText);
    formData.append('perguntaId', String(item.id));
    formData.append('usuarioId', String(user.id));
    if (imagem) formData.append('imagem', imagem);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/respostas`, { method: 'POST', body: formData });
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
      setIsSubmittingReply(false);
    }
  };

  const canDeleteQuestion = user && (user.id === item.usuario.id || user.tipo === 'PROFESSOR');

  return (
    <div className="questionBlock">
      <div className="questionMeta">
        <OrangeCircleIcon />
        <UserDisplay usuario={item.usuario} />
        <div className="owner-actions">
          {user && user.id === item.usuario.id && !isEditing && (
            <button title="Editar pergunta" onClick={() => setIsEditing(true)} className="action-button edit-button"><FiEdit size={14} /></button>
          )}
          {canDeleteQuestion && !isEditing && (
            <button title="Excluir pergunta" onClick={handleDeleteQuestion} className="action-button delete-button"><FiTrash2 size={14} /></button>
          )}
          {user && user.id !== item.usuario.id && (
            <button title="Denunciar pergunta" onClick={() => onReport('pergunta', item.id)} className="action-button report-button"><FiFlag size={14} /></button>
          )}
        </div>
      </div>
      
      <div className="questionBox">
        {isEditing ? (
          <div className="edit-form">
            <textarea 
              className="edit-textarea" 
              value={editedTitle} 
              onChange={(e) => setEditedTitle(e.target.value)} 
              rows={2} 
              disabled={isSubmittingEdit} 
            />
            <div className="edit-actions">
              <button 
                onClick={() => { setIsEditing(false); setEditedTitle(item.titulo); }} 
                className="edit-button cancel" 
                disabled={isSubmittingEdit}
              >
                Cancelar
              </button>
              <button 
                onClick={handleEditQuestion} 
                className="edit-button save" 
                disabled={isSubmittingEdit}
              >
                {isSubmittingEdit ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        ) : (
          <div className="questionContent">
            <span>{item.titulo}</span>
            {item.imagemUrl && (
              <button 
                className="attachment-btn" 
                onClick={() => onImageClick(item.imagemUrl!)}
              >
                <i className="fas fa-paperclip"></i>Ver Anexo
              </button>
            )}
            <div className="questionActions">
              <button 
                onClick={handleQuestionLikeToggle} 
                disabled={!user || isSubmittingQuestionLike} 
                className={`likeButton ${isQuestionLiked ? 'liked' : ''}`}
                data-count={questionLikeCount}
                aria-label={isQuestionLiked ? "Remover curtida" : "Curtir Pergunta"}
              >
                <img 
                  src={isQuestionLiked ? "/heart-fill.svg" : "/heart.svg"} 
                  alt="Ícone de coração" 
                  width="18" 
                  height="18"
                />
              </button>
            </div>
          </div>
        )}
        {!isEditing && item.respostas.length > 0 && (
          <div className="responseCount">
            <CommentIcon />
            <span>{item._count?.respostas || item.respostas.length} Respostas</span>
          </div>
        )}
      </div>
      
      <div className="answersList">
        {answersToShow.map((answer) => (
          <AnswerItem
            key={answer.id}
            answer={answer}
            onAuthRequired={onAuthRequired}
            onImageClick={onImageClick}
            onActionCompleted={onReplyPosted}
            onReport={onReport}
          />
        ))}
      </div>

      {sortedAnswers.length > 3 && (
        <button className="show-more-button" onClick={() => setShowAllAnswers(!showAllAnswers)}>
          {showAllAnswers ? 'Ver menos' : `Ver mais ${sortedAnswers.length - 3} respostas...`}
        </button>
      )}
      
      <div className="replyAction">
        {!isReplying && (
          <button className="replyToggleButton" onClick={handleToggleReply}>
            Responder
          </button>
        )}
        {isReplying && user && (
          <div className="replyForm">
            <textarea 
              className="replyTextarea" 
              rows={3} 
              placeholder="Escreva sua resposta aqui..." 
              value={replyText} 
              onChange={(e) => setReplyText(e.target.value)} 
              disabled={isSubmittingReply} 
            />
            
            {preview && (
              <div className="previewContainer">
                <img src={preview} alt="Pré-visualização da imagem" className="imagePreview" />
                <button onClick={() => { setImagem(null); setPreview(null); }} className="removeImageButton">
                  &times;
                </button>
              </div>
            )}
            
            <div className="replyFormActions">
              <label htmlFor={`resposta-imagem-upload-${item.id}`} className="image-upload-btn" title="Anexar uma imagem">
                <i className="fas fa-image"></i>
                <span>Imagem</span>
              </label>
              <input 
                id={`resposta-imagem-upload-${item.id}`} 
                type="file" 
                accept="image/png, image/jpeg, image/gif" 
                onChange={handleImageChange} 
                style={{ display: 'none' }} 
                disabled={isSubmittingReply} 
              />
              
              <button 
                className="replySubmitButton" 
                onClick={handleSubmitReply} 
                disabled={isSubmittingReply}
              >
                {isSubmittingReply ? 'Enviando...' : 'Enviar Resposta'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};