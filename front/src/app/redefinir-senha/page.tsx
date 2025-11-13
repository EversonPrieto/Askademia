// src/app/redefinir-senha/page.tsx

import { Suspense } from 'react';
import Link from 'next/link';
import RedefinirSenhaForm from '@/components/RedefinirSenhaForm'; // Importa o novo componente
// Importe seus estilos aqui se necessário, ex:
// import '@/styles/recovery.css';

export default function RedefinirSenhaPage() {
  return (
    <div className='recovery-page'>
      <main className='main-recovery'>
        <h1 className="recovery-title">Redefinir Senha</h1>
        <p className="recovery-description">
          Digite o código recebido por email e sua nova senha.
        </p>

        <Suspense fallback={
          <div className="recovery-form" style={{textAlign: 'center', padding: '2rem'}}>
            <p>Carregando formulário...</p>
          </div>
        }>
          <RedefinirSenhaForm />
        </Suspense>

        <p className="recovery-back">
          <Link href="/login">Voltar para o Login</Link>
        </p>
      </main>
    </div>
  );
}