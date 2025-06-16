export interface PerguntaI {
  id: number;
  titulo: string;
  descricao: string;
  createdAt: string;
  usuario?: {
    nome: string;
  };
}