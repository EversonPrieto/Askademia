'use client'

import { useState } from 'react';
import { CloseIcon } from './Icons';
import '../styles/home.css';

const motivos = ['SPAM', 'ODIO', 'IMPROPRIO', 'OUTRO'];

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (motivo: string, justificativa: string) => void;
}

export default function ReportModal({ isOpen, onClose, onSubmit }: ReportModalProps) {
  const [selectedMotivo, setSelectedMotivo] = useState('IMPROPRIO');
  const [justificativa, setJustificativa] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSubmit(selectedMotivo, justificativa);
    setIsSubmitting(false);
    onClose(); 
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-button" onClick={onClose}><CloseIcon /></button>
        
        <h3 className="modal-title">Denunciar Conteúdo</h3>
        <p className="modal-text">Selecione o motivo da denúncia. Sua identidade será mantida em sigilo.</p>
        
        <div className="report-motivos">
          {motivos.map(motivo => (
            <button
              key={motivo}
              className={`report-motivo-button ${selectedMotivo === motivo ? 'selected' : ''}`}
              onClick={() => setSelectedMotivo(motivo)}
            >
              {motivo}
            </button>
          ))}
        </div>

        <textarea
          className="report-justificativa"
          rows={3}
          placeholder="Forneça mais detalhes (opcional, mas recomendado para 'Outro')"
          value={justificativa}
          onChange={(e) => setJustificativa(e.target.value)}
        />
        
        <div className="modal-actions">
          <button onClick={handleSubmit} className="modal-button login" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando...' : 'Enviar Denúncia'}
          </button>
        </div>
      </div>
    </div>
  );
}