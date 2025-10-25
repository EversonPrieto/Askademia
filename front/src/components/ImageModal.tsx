'use client'

import { CloseIcon } from './Icons';
// import '../styles/home.css';

interface ImageModalProps {
  imageUrl: string | null;
  onClose: () => void;
}

export default function ImageModal({ imageUrl, onClose }: ImageModalProps) {
  if (!imageUrl) {
    return null;
  }

  return (
    <div className="image-modal-backdrop" onClick={onClose}>
      <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="image-modal-close-button" onClick={onClose}>
          <CloseIcon />
        </button>
        <img src={imageUrl} alt="Visualização de anexo" className="image-modal-image" />
      </div>
    </div>
  );
}