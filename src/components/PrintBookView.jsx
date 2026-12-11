import React from 'react';
import CoverFace from './CoverFace';
import PageRenderer from './PageRenderer';

export default function PrintBookView({ book }) {
  if (!book) return null;
  const spreads = book.spreads || [];

  return (
    <div className="print-book-root">
      {/* Cover Sheet */}
      <div className="print-sheet">
        <div className="w-[360px] aspect-[3/4.1] rounded-[6px] overflow-hidden border border-slate-200 shadow-lg">
          <CoverFace book={book} size="full" />
        </div>
      </div>

      {/* All Spreads */}
      {spreads.map((sp, idx) => (
        <div key={idx} className="print-sheet">
          <div className="w-[820px] grid grid-cols-2 border border-slate-200 rounded overflow-hidden bg-white">
            <PageRenderer
              page={sp.left}
              side="left"
              pageNum={idx * 2 + 1}
              readOnly
              exportMode
            />
            <PageRenderer
              page={sp.right}
              side="right"
              pageNum={idx * 2 + 2}
              readOnly
              exportMode
            />
          </div>
        </div>
      ))}
    </div>
  );
}
