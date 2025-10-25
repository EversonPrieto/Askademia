'use client'

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { PerguntaI } from '@/utils/types/perguntas';
import { TipoUsuario } from '@/utils/types/usuarios';
import { OrangeCircleIcon, ProfessorStarIcon, MonitorStarIcon } from '@/components/Icons';
import AuthModal from '@/components/AuthModal';
import ImageModal from '@/components/ImageModal';
import ReportModal from '@/components/ReportModal';
import Pagination from '@/components/Pagination';
import { QuestionBlock } from '@/components/Perguntas';
// import '@/styles/home.css';

export const UserDisplay = ({ usuario }: { usuario: { nome: string; tipo: TipoUsuario } }) => {
  if (usuario.tipo === 'ALUNO') return <span>Aluno</span>;
  return (
    <>
      <span>{usuario.nome}</span>
      {usuario.tipo === 'PROFESSOR' && <ProfessorStarIcon />}
      {usuario.tipo === 'MONITOR' && <MonitorStarIcon />}
    </>
  );
};

const NewQuestionForm = ({ disciplinaId, onQuestionAsked, onAuthRequired }: { disciplinaId: number; onQuestionAsked: () => void; onAuthRequired: () => void; }) => {
  const [title, setTitle] = useState('');
  const [imagem, setImagem] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImagem(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      onAuthRequired();
      return;
    }
    if (!title.trim()) {
      toast.error('Por favor, escreva sua pergunta.');
      return;
    }
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('titulo', title);
    formData.append('descricao', "");
    formData.append('usuarioId', String(user.id));
    formData.append('disciplinaId', String(disciplinaId));
    if (imagem) formData.append('imagem', imagem);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/perguntas`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Erro ao enviar a pergunta.');
      toast.success('Sua pergunta foi enviada!');
      setTitle('');
      setImagem(null);
      setPreview(null);
      onQuestionAsked();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível enviar a pergunta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="newQuestionContainer">
      <div className="questionInputWrapper">
        <OrangeCircleIcon />
        <input 
          type="text" 
          className="questionInput" 
          placeholder={user ? "Qual é a sua dúvida?" : "Faça login para perguntar"} 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} 
          disabled={!user || isSubmitting}
        />

        <label htmlFor="pergunta-imagem-upload" className="image-upload-btn" title="Anexar uma imagem">
          <i className="fas fa-image"></i>
          <span>Imagem</span>
        </label>
        <input 
          id="pergunta-imagem-upload" 
          type="file" 
          accept="image/png, image/jpeg, image/gif" 
          onChange={handleImageChange} 
          style={{ display: 'none' }} 
          disabled={!user || isSubmitting}
        />
        
        <button className="askButton" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? 'Enviando...' : 'Perguntar'}
        </button>
      </div>

      {preview && (
        <div className="previewContainer">
          <img src={preview} alt="Pré-visualização da imagem" className="imagePreview" />
          <button onClick={() => { setImagem(null); setPreview(null); }} className="removeImageButton">
            &times;
          </button>
        </div>
      )}
    </div>
  );
};

const PAGE_SIZE = 10;

export default function ForumPorDisciplinaPage() {
  const params = useParams();
  const disciplinaId = Number(params.id);

  const [questions, setQuestions] = useState<PerguntaI[]>([]);
  const [disciplinaNome, setDisciplinaNome] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [viewingImageUrl, setViewingImageUrl] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportingContent, setReportingContent] = useState<{ type: 'pergunta' | 'resposta', id: number } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);

  const fetchForumData = useCallback(async (pageToFetch: number) => {
    if (!disciplinaId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [disciplinaRes, perguntasRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_URL_API}/disciplinas/${disciplinaId}`),
        fetch(`${process.env.NEXT_PUBLIC_URL_API}/disciplinas/${disciplinaId}/perguntas?page=${pageToFetch}&pageSize=${PAGE_SIZE}`)
      ]);
      if (!disciplinaRes.ok || !perguntasRes.ok) throw new Error('Não foi possível carregar os dados do fórum.');
      const disciplinaData = await disciplinaRes.json();
      const perguntasPaginadas = await perguntasRes.json();
      setDisciplinaNome(disciplinaData.nome);
      setQuestions(perguntasPaginadas.perguntas);
      setTotalQuestions(perguntasPaginadas.totalPerguntas);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro.');
    } finally {
      setIsLoading(false);
    }
  }, [disciplinaId]);

  useEffect(() => {
    if (disciplinaId > 0) {
      fetchForumData(currentPage);
    }
  }, [fetchForumData, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = Math.ceil(totalQuestions / PAGE_SIZE);

  const handleOpenReportModal = (type: 'pergunta' | 'resposta', id: number) => {
    if (!user) { setIsAuthModalOpen(true); return; }
    setReportingContent({ type, id });
    setIsReportModalOpen(true);
  };

  const handleSendReport = async (motivo: string, justificativa: string) => {
    if (!reportingContent || !user) return;
    const body = {
      motivo, justificativa, denuncianteId: user.id,
      perguntaId: reportingContent.type === 'pergunta' ? reportingContent.id : undefined,
      respostaId: reportingContent.type === 'resposta' ? reportingContent.id : undefined,
    };
    const promise = () => new Promise(async (resolve, reject) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/denuncias`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (response.ok) resolve("Sua denúncia foi enviada para análise.");
      else reject("Não foi possível enviar a denúncia.");
    });
    toast.promise(promise, { loading: "Enviando...", success: (msg) => String(msg), error: (err) => `Erro: ${err}` });
  };
  
  const filteredQuestions = questions.filter(q =>
    q.titulo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderContent = () => {
    if (isLoading) return <p>Carregando fórum...</p>;
    if (error) return <p>Erro: {error}</p>;
    if (totalQuestions === 0) return <p>Ainda não há perguntas nesta disciplina. Seja o primeiro a perguntar!</p>;
    if (filteredQuestions.length === 0 && searchTerm) return <p>Nenhuma pergunta encontrada para "{searchTerm}" nesta página.</p>;

    return filteredQuestions.map((item, index) => (
      <div key={item.id}>
        <QuestionBlock
          item={item}
          onReplyPosted={() => fetchForumData(currentPage)}
          onAuthRequired={() => setIsAuthModalOpen(true)}
          onImageClick={setViewingImageUrl}
          onReport={handleOpenReportModal}
        />
        {index < filteredQuestions.length - 1 && <hr className="divider" />}
      </div>
    ));
  };

  return (
    <>
      <main className="container">
        <h1 className="forum-title">Fórum de: <strong>{disciplinaNome || '...'}</strong></h1>
        <NewQuestionForm
          disciplinaId={disciplinaId}
          onQuestionAsked={() => {
            if (currentPage === 1) {
              fetchForumData(1);
            } else {
              setCurrentPage(1);
            }
          }}
          onAuthRequired={() => setIsAuthModalOpen(true)}
        />
        <hr className="divider" />
        <h2 className="sectionTitle">Outros usuários já perguntaram....</h2>
        <div className="search-container-forum">
          <input
            type="text"
            className="search-input-forum"
            placeholder="Buscar pelo título da pergunta nesta disciplina..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="qaFeed">{renderContent()}</div>
        
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </main>
      
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <ImageModal imageUrl={viewingImageUrl} onClose={() => setViewingImageUrl(null)} />
      <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} onSubmit={handleSendReport} />
    </>
  );
}