export interface PerguntaI {
  id: number;
  titulo: string;
  descricao: string;
  createdAt: string;
  usuario?: {
    nome: string;
  };
}

export interface PerguntaAdminI {
  id: number;
  titulo: string;
  createdAt: string;
  disciplinaId: number;
  usuario: {
    nome: string;
  } | null;
}
