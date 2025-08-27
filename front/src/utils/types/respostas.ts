import { UsuarioI } from "./usuarios";

export interface RespostaI {
  id: number;
  descricao: string;
  createdAt: string; // ou Date
  usuario: UsuarioI;
  likes: LikeI[]; // Array de quem curtiu
  _count?: { // O '?' indica que pode não existir
    likes: number; // A contagem de likes
  }
}

export interface LikeI {
  id: number;
  usuarioId: number;
  respostaId: number;
  _count: number;
}