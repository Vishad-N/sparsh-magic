'use client';

export default function PrintButton() {
  return (
    <button type="button" className="in-btn" onClick={() => window.print()}>
      Print or save as PDF
    </button>
  );
}
