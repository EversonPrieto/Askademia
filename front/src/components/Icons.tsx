// /src/app/components/Icons.tsx

// Ícone para o menu da navbar
export const MenuIcon = () => (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="30" height="4" rx="2" fill="#F49F0A"/>
      <rect y="10" width="30" height="4" rx="2" fill="#F49F0A"/>
      <rect y="20" width="30" height="4" rx="2" fill="#F49F0A"/>
    </svg>
);

// Ícone de círculo laranja para avatares
export const OrangeCircleIcon = () => (
    <div style={{
      width: '24px',
      height: '24px',
      backgroundColor: '#f59e0b',
      borderRadius: '50%',
      flexShrink: 0,
    }}></div>
);
  
// Ícone de balão de comentário
export const CommentIcon = () => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="#3B82F6"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10zm-9-4H8v-2h4v2zm4 0h-2v-2h2v2zm0-4H8V5h8v2z" />
    </svg>
);