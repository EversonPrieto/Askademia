import { UsuarioI } from "./usuarios";

export interface RespostaI {
  id: number;
  descricao: string;
  imagemUrl?: string;
  createdAt: string; 
  usuario: UsuarioI;
  likes: LikeI[]; 
  _count?: { 
    likes: number; 
  }
}

export interface LikeI {
  id: number;
  usuarioId: number;
  respostaId: number;
  _count: number;
}