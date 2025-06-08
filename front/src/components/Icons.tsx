"use client";

export const OrangeCircleIcon = () => (
  <div style={{
    width: '24px',
    height: '24px',
    backgroundColor: '#f59e0b',
    borderRadius: '50%',
    flexShrink: 0,
  }}></div>
);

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

export const StarIcon = ({ color = '#f59e0b', fill = 'currentColor' }) => (
    <svg 
        width="18" 
        height="18" 
        viewBox="0 0 24 24" 
        stroke={color}
        fill={fill} 
        strokeWidth={fill === 'none' ? '2' : '0'} 
        strokeLinecap="round" 
        strokeLinejoin="round"
    >
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
);