import { UsuarioI } from "./usuarios";
import { LikeRespostaI } from "./likes"; // Importação atualizada

export interface RespostaI {
  id: number;
  descricao: string;
  imagemUrl?: string;
  createdAt: string;
  usuario: UsuarioI;
  likes: LikeRespostaI[]; // ATUALIZADO: Usa a interface mais específica
  _count?: {
    likes: number;
  }
}