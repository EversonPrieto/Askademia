'use client'

import { usePagination, DOTS } from '@/hooks/usePagination';
// import '../styles/pagination.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1
}: PaginationProps) {

  const paginationRange = usePagination({
    currentPage,
    totalPages,
    siblingCount,
  });

  if (totalPages <= 1) {
    return null;
  }

  const onNext = () => onPageChange(currentPage + 1);
  const onPrevious = () => onPageChange(currentPage - 1);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _lastPage = paginationRange[paginationRange.length - 1];

  return (
    <nav className="pagination-container" aria-label="Paginação">
      <button
        onClick={onPrevious}
        disabled={currentPage === 1}
        className="pagination-button arrow"
      >
        &larr;
      </button>

      <div className="pagination-numbers">
        {paginationRange.map((pageNumber, index) => {
          if (pageNumber === DOTS) {
            return <span key={index} className="pagination-dots">&#8230;</span>;
          }
          return (
            <button
              key={index}
              onClick={() => onPageChange(pageNumber as number)}
              className={`pagination-button ${currentPage === pageNumber ? 'active' : ''}`}
            >
              {pageNumber}
            </button>
          );
        })}
      </div>

      <button
        onClick={onNext}
        disabled={currentPage === totalPages || totalPages === 0}
        className="pagination-button arrow"
      >
        &rarr;
      </button>
    </nav>
  );
}