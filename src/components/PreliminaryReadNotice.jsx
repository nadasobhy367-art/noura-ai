import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PRELIMINARY_READ } from '../data/reportData';

/**
 * The line that keeps a model output in its place: this is a preliminary read
 * that comes before a radiologist, not a diagnosis.
 *
 * It sits on the result view and on the structured report, in both of the
 * app's languages.
 */
const BADGE = { en: 'Preliminary read', ar: 'قراءة أولية' };

const PreliminaryReadNotice = ({ className = '' }) => {
  const { isArabic } = useLanguage();
  const text = isArabic ? PRELIMINARY_READ.ar : PRELIMINARY_READ.en;
  const badge = isArabic ? BADGE.ar : BADGE.en;

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      role="note"
      aria-label={badge}
      className={`rounded-2xl border-2 border-indigo-300 bg-indigo-50 p-4 md:p-5 ${className}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
        <span className="shrink-0 self-start rounded bg-indigo-900 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-indigo-50 sm:mt-0.5">
          {badge}
        </span>
        <p className="text-sm font-medium leading-relaxed text-indigo-950">{text}</p>
      </div>
    </section>
  );
};

export default PreliminaryReadNotice;
