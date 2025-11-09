export interface NotificacaoI {
    id: number;
    mensagem: string;
    lida: boolean;
    createdAt: string;
    resposta: {
        pergunta: {
            titulo: string;
            disciplina: {
                id: number;
            }
        }
    };
}