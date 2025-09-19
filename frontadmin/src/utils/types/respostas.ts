
export interface RespostaAdminI {
  id: number;
  descricao: string;
  createdAt: string;
  usuario: {
    nome: string;
  } | null;
  pergunta: {
    titulo: string;
    disciplinaId: number;
  };
}