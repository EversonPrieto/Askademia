import { TipoUsuario } from '@/utils/types/usuarios';
import { ProfessorStarIcon, MonitorStarIcon } from '@/components/Icons';

export const UserDisplay = ({ usuario }: { usuario: { nome: string; tipo: TipoUsuario } }) => {
  if (usuario.tipo === 'ALUNO') return <span>Aluno</span>;
  return (
    <>
      <span>{usuario.nome}</span>
      {usuario.tipo === 'PROFESSOR' && <ProfessorStarIcon />}
      {usuario.tipo === 'MONITOR' && <MonitorStarIcon />}
    </>
  );
};