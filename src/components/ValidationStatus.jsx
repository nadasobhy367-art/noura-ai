import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { VALIDATION_STATUS } from '../data/reportData';

/**
 * The empty validation place.
 *
 * A radiologist said she would only fully trust the model once she saw its
 * sensitivity and specificity next to an expert radiologist's own reads. Those
 * figures do not exist, so this card shows the shape of the evidence without
 * inventing any of it. Keep it empty until real validation work produces the
 * numbers.
 */
const ValidationStatus = ({ className = '' }) => {
  const { isArabic } = useLanguage();
  const text = isArabic ? VALIDATION_STATUS.ar : VALIDATION_STATUS.en;

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      aria-label={text.title}
      className={`rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/60 p-5 md:p-6 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold text-rose-950">{text.title}</h2>
        <span className="rounded bg-rose-900 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-rose-50">
          {text.badge}
        </span>
      </div>

      <p className="text-sm leading-relaxed text-rose-950">{text.lead}</p>

      <div className="mt-4 overflow-hidden rounded-xl border border-rose-200 bg-white">
        <table className="w-full text-start text-sm">
          <tbody>
            {text.rows.map(row => (
              <tr key={row.label} className="border-b border-rose-100 last:border-0">
                <th className="py-2.5 pe-3 ps-3 text-start text-xs font-semibold text-gray-700 sm:text-sm">
                  {row.label}
                </th>
                <td className="py-2.5 pe-3 text-end text-xs font-bold text-rose-800 sm:text-sm">
                  <span className="inline-block rounded border border-dashed border-rose-300 bg-rose-50 px-2 py-0.5">
                    {row.value}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-xs font-medium text-rose-800">{text.emptyNote}</p>

      <div className="mt-5 rounded-xl border border-rose-200 bg-white p-4">
        <h3 className="mb-2 text-sm font-bold text-rose-950">{text.nextTitle}</h3>
        <ul className="space-y-2">
          {text.next.map(item => (
            <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-gray-700">
              <span aria-hidden="true" className="mt-0.5 text-rose-500">
                ▫
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-rose-900">{text.foot}</p>
    </section>
  );
};

export default ValidationStatus;
