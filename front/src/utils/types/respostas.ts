import { UsuarioI } from "./usuarios";
import { LikeRespostaI } from "./likes";

export interface RespostaI {
  id: number;
  descricao: string;
  imagemUrl?: string;
  createdAt: string;
  usuario: UsuarioI;
  likes: LikeRespostaI[];
  _count?: {
    likes: number;
  }
}