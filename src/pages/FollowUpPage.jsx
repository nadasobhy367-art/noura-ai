import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import DemoNotice from '../components/DemoNotice';
import {
  getFollowUpCases,
  getFollowUpCase,
  daysBetween,
  SAMPLE_STUDY_NOTES,
} from '../data/followUpData';

/**
 * Follow-up comparison.
 *
 * A radiologist said the real time cost in her work is not the first read: it
 * is putting a current study next to a prior one and judging whether the
 * finding has grown, shrunk or stayed the same. This screen is that comparison:
 * two studies from different dates side by side, the change between them, and a
 * plain progression / stable / regression label.
 *
 * All of it is sample data from `data/followUpData.js`, entered by hand. The
 * detection models do not compare studies and do not compute the deltas or the
 * label, and the screen says so on its face.
 */

const TEXT = {
  en: {
    pageTitle: 'Follow-up comparison',
    pageSubtitle: 'Prior study and current study, side by side',
    back: 'Back to worklist',
    whatTitle: 'What this screen is',
    whatBody:
      'A demonstration of the follow-up workflow a radiologist uses: compare the same finding across two studies and read the change. The two studies, their findings, the deltas and the progression label are sample values typed into the demo data set. The detection models do not compare studies and do not produce this comparison.',
    patient: 'Patient',
    age: 'Age',
    years: 'years',
    prior: 'Prior study',
    current: 'Current study',
    studyDate: 'Study date',
    accession: 'Accession',
    modality: 'Modality',
    bodyPart: 'Body part',
    laterality: 'Laterality',
    view: 'View',
    finding: 'Finding',
    size: 'Largest finding',
    count: 'Number of findings',
    margins: 'Margins',
    interval: 'Interval between the studies',
    days: 'days',
    comparable: 'Same modality, side and view',
    yes: 'yes',
    changeTitle: 'What changed',
    whatChanged: 'Measure',
    priorCol: 'Prior',
    currentCol: 'Current',
    deltaCol: 'Change',
    labelTitle: 'Follow-up label',
    labelNote: 'Sample label from the demo data set, not a model decision.',
    progression: 'Progression',
    regression: 'Regression',
    stable: 'Stable',
    openReport: 'Open structured report for the current study',
    openResults: 'Open the current study',
    sampleTag: 'Sample data',
    lesionNote: 'Sample finding from the demo data set.',
    noComparable: 'These two studies are not directly comparable.',
  },
  ar: {
    pageTitle: 'مقارنة المتابعة',
    pageSubtitle: 'الفحص السابق والفحص الحالي جنب بعض',
    back: 'رجوع لقائمة الفحوصات',
    whatTitle: 'الشاشة دي إيه',
    whatBody:
      'عرض لطريقة المتابعة اللي بيستخدمها الراديولوجي: يقارن نفس الإصابة في فحصين ويقرأ التغيير. الفحصين والنتائج والفرق بينهم وتسمية التطور كلها قيم تجريبية متكتوبة في ملف البيانات. موديلات الكشف مش بتقارن الفحوصات ومش بتطلع المقارنة دي.',
    patient: 'المريض',
    age: 'السن',
    years: 'سنة',
    prior: 'الفحص السابق',
    current: 'الفحص الحالي',
    studyDate: 'تاريخ الفحص',
    accession: 'رقم الفحص',
    modality: 'نوع الأشعة',
    bodyPart: 'منطقة الجسم',
    laterality: 'الجانب',
    view: 'المشهد',
    finding: 'النتيجة',
    size: 'أكبر حجم للإصابة',
    count: 'عدد النتائج',
    margins: 'الحدود',
    interval: 'المدة بين الفحصين',
    days: 'يوم',
    comparable: 'نفس نوع الأشعة والجانب والمشهد',
    yes: 'أيوه',
    changeTitle: 'اللي اتغير',
    whatChanged: 'البند',
    priorCol: 'السابق',
    currentCol: 'الحالي',
    deltaCol: 'التغيير',
    labelTitle: 'تسمية المتابعة',
    labelNote: 'تسمية تجريبية من ملف البيانات، مش قرار موديل.',
    progression: 'تطور (Progression)',
    regression: 'تحسن (Regression)',
    stable: 'مستقر (Stable)',
    openReport: 'افتح التقرير المنظّم للفحص الحالي',
    openResults: 'افتح الفحص الحالي',
    sampleTag: 'بيانات تجريبية',
    lesionNote: 'نتيجة تجريبية من ملف البيانات.',
    noComparable: 'الفحصين دول مش قابلين للمقارنة المباشرة.',
  },
};

const CHANGE_STYLE = {
  progression: {
    box: 'border-red-300 bg-red-50',
    text: 'text-red-900',
    chip: 'bg-red-600 text-white',
    arrow: '↑',
  },
  regression: {
    box: 'border-emerald-300 bg-emerald-50',
    text: 'text-emerald-900',
    chip: 'bg-emerald-600 text-white',
    arrow: '↓',
  },
  stable: {
    box: 'border-sky-300 bg-sky-50',
    text: 'text-sky-900',
    chip: 'bg-sky-600 text-white',
    arrow: '→',
  },
};

const formatDate = value => {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const StudyCard = ({ study, kind, item, t, isArabic }) => {
  const isPrior = kind === 'prior';
  const lesion = study.lesion;

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg"
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${
          isPrior ? 'border-gray-200 bg-gray-100' : 'border-blue-200 bg-blue-50'
        }`}
      >
        <span
          className={`rounded px-2 py-0.5 text-[11px] font-black uppercase tracking-wide ${
            isPrior ? 'bg-gray-700 text-white' : 'bg-blue-700 text-white'
          }`}
        >
          {isPrior ? t.prior : t.current}
        </span>
        <div className="text-end">
          <p className="text-sm font-bold text-gray-900">{formatDate(study.studyDate)}</p>
          <p className="text-[11px] text-gray-500">
            {t.accession}: {study.accession}
          </p>
        </div>
      </div>

      <div className="bg-black p-3 md:p-4">
        <div className="relative mx-auto w-full max-w-sm">
          <img
            src={`${process.env.PUBLIC_URL}${study.image}`}
            alt={`${isPrior ? t.prior : t.current} — ${formatDate(study.studyDate)}`}
            className="w-full rounded-lg"
          />
          <div
            className="pointer-events-none absolute rounded border-2 border-amber-400"
            style={{
              left: `${study.roi.x}%`,
              top: `${study.roi.y}%`,
              width: `${study.roi.w}%`,
              height: `${study.roi.h}%`,
            }}
          />
        </div>
        <p className="mt-2 text-center text-[10px] leading-relaxed text-gray-300">
          {isArabic ? SAMPLE_STUDY_NOTES.imageAr : SAMPLE_STUDY_NOTES.image}
        </p>
      </div>

      <div className="flex-1 p-4">
        <dl className="mb-4 text-sm">
          <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-1.5">
            <dt className="text-xs uppercase tracking-wide text-gray-500">{t.modality}</dt>
            <dd className="text-end font-semibold text-gray-900">
              {isArabic ? item.modalityAr : item.modality}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-1.5">
            <dt className="text-xs uppercase tracking-wide text-gray-500">{t.bodyPart}</dt>
            <dd className="text-end font-semibold text-gray-900">
              {(isArabic ? item.bodyPartAr : item.bodyPart) +
                ' · ' +
                (isArabic ? item.lateralityAr : item.laterality)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 py-1.5">
            <dt className="text-xs uppercase tracking-wide text-gray-500">{t.view}</dt>
            <dd className="text-end font-semibold text-gray-900">
              {isArabic ? item.viewAr : item.view}
            </dd>
          </div>
        </dl>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-600">
            {t.finding}
          </p>
          <p className="text-sm leading-relaxed text-gray-800">
            {isArabic ? lesion.descriptionAr : lesion.description}
          </p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-xs text-gray-500">{t.size}</dt>
              <dd className="font-bold text-gray-900">{lesion.sizeMm} mm</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-xs text-gray-500">{t.count}</dt>
              <dd className="font-bold text-gray-900">{lesion.count}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-xs text-gray-500">{t.margins}</dt>
              <dd className="text-end font-semibold text-gray-900">
                {isArabic ? lesion.marginsAr : lesion.margins}
              </dd>
            </div>
          </dl>
        </div>
        <p className="mt-2 text-[10px] text-gray-500">
          {isArabic ? SAMPLE_STUDY_NOTES.lesionAr : SAMPLE_STUDY_NOTES.lesion}
        </p>
      </div>
    </section>
  );
};

const FollowUpPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isArabic } = useLanguage();
  const t = isArabic ? TEXT.ar : TEXT.en;
  const cases = getFollowUpCases();

  const requested = new URLSearchParams(location.search).get('patient');
  const [patientId, setPatientId] = useState(() =>
    getFollowUpCase(requested) ? String(requested) : cases[0].patientId
  );
  const item = getFollowUpCase(patientId) || cases[0];
  const style = CHANGE_STYLE[item.change] || CHANGE_STYLE.stable;
  const interval = daysBetween(item.prior.studyDate, item.current.studyDate);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-blue-50">
      <header className="border-b border-gray-200 bg-white pt-14 shadow-sm md:pt-0">
        <div className="container mx-auto px-4 py-4 md:pr-60">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600">
                <span className="text-lg text-white">🔁</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{t.pageTitle}</h1>
                <p className="text-xs text-gray-500">{t.pageSubtitle}</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/doctor-dashboard')}
              className="self-start rounded-lg border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 md:self-auto"
            >
              ← {t.back}
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <DemoNotice />
        </div>

        {/* What this screen is */}
        <section
          dir={isArabic ? 'rtl' : 'ltr'}
          className="mb-6 rounded-2xl border border-gray-300 bg-white p-4 md:p-5"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
            <span className="shrink-0 self-start rounded bg-gray-800 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-white sm:mt-0.5">
              {t.sampleTag}
            </span>
            <div>
              <h2 className="text-sm font-bold text-gray-900 md:text-base">{t.whatTitle}</h2>
              <p className="mt-1 text-sm leading-relaxed text-gray-700">{t.whatBody}</p>
            </div>
          </div>
        </section>

        {/* Patient picker */}
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {t.patient}
          </p>
          <div className="flex flex-wrap gap-2">
            {cases.map(entry => {
              const active = entry.patientId === item.patientId;
              return (
                <button
                  key={entry.patientId}
                  type="button"
                  onClick={() => setPatientId(entry.patientId)}
                  aria-pressed={active}
                  className={`min-w-0 rounded-xl border px-3 py-2 text-start text-sm transition ${
                    active
                      ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-sm'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300'
                  }`}
                >
                  <span className="block font-bold">
                    {isArabic ? entry.patientNameAr : entry.patientName}
                  </span>
                  <span className="block text-[11px] text-gray-500">
                    {formatDate(entry.prior.studyDate)} → {formatDate(entry.current.studyDate)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-gray-600">
            {t.patient}:{' '}
            <span className="font-semibold text-gray-900">
              {isArabic ? item.patientNameAr : item.patientName}
            </span>{' '}
            • {item.patientId} • {t.age}: {item.age} {t.years}
          </p>
        </div>

        {/* Interval line */}
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-gray-700">
          <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm ring-1 ring-gray-200">
            {t.interval}: {interval} {t.days}
          </span>
          <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm ring-1 ring-gray-200">
            {t.comparable}: {item.comparable ? t.yes : '—'}
          </span>
        </div>

        {/* The two studies */}
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <StudyCard study={item.prior} kind="prior" item={item} t={t} isArabic={isArabic} />
          <StudyCard study={item.current} kind="current" item={item} t={t} isArabic={isArabic} />
        </div>

        {/* What changed */}
        <div className="mb-6 grid gap-4 lg:grid-cols-3">
          <section
            dir={isArabic ? 'rtl' : 'ltr'}
            className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg lg:col-span-2"
          >
            <h2 className="border-b border-gray-200 px-4 py-3 text-lg font-bold text-gray-900">
              {t.changeTitle}
            </h2>

            {/* Phone: one card per measure */}
            <div className="divide-y divide-gray-100 md:hidden">
              {item.rows.map(row => (
                <div key={row.what} className="p-4">
                  <p className="mb-2 text-sm font-bold text-gray-900">
                    {isArabic ? row.whatAr : row.what}
                  </p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <span className="text-gray-500">{t.priorCol}</span>
                    <span className="text-end font-semibold text-gray-900">
                      {isArabic ? row.priorAr || row.prior : row.prior}
                    </span>
                    <span className="text-gray-500">{t.currentCol}</span>
                    <span className="text-end font-semibold text-gray-900">
                      {isArabic ? row.currentAr || row.current : row.current}
                    </span>
                    <span className="text-gray-500">{t.deltaCol}</span>
                    <span className={`text-end font-bold ${style.text}`}>
                      {isArabic ? row.deltaAr : row.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: one table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-start text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-2 text-start font-semibold">{t.whatChanged}</th>
                    <th className="px-4 py-2 text-start font-semibold">{t.priorCol}</th>
                    <th className="px-4 py-2 text-start font-semibold">{t.currentCol}</th>
                    <th className="px-4 py-2 text-start font-semibold">{t.deltaCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {item.rows.map(row => (
                    <tr key={row.what} className="border-b border-gray-100 last:border-0">
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        {isArabic ? row.whatAr : row.what}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {isArabic ? row.priorAr || row.prior : row.prior}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {isArabic ? row.currentAr || row.current : row.current}
                      </td>
                      <td className={`px-4 py-3 font-bold ${style.text}`}>
                        {isArabic ? row.deltaAr : row.delta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* The label */}
          <section
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`min-w-0 rounded-2xl border-2 p-5 ${style.box}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              {t.labelTitle}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl font-black ${style.chip}`}
                aria-hidden="true"
              >
                {style.arrow}
              </span>
              <p className={`text-2xl font-black leading-tight ${style.text}`}>
                {t[item.change]}
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-gray-800">
              {isArabic ? item.changeNoteAr : item.changeNote}
            </p>
            <p className="mt-3 rounded-lg bg-white/70 px-2 py-1 text-[11px] font-medium text-gray-600">
              {t.labelNote}
            </p>
          </section>
        </div>

        {/* Ways on */}
        <div className="flex flex-wrap gap-3">
          {item.current.scanId && (
            <button
              onClick={() => navigate(`/report?scan=${item.current.scanId}`)}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {t.openReport} →
            </button>
          )}
          {item.current.scanId && (
            <button
              onClick={() => navigate(`/results?scan=${item.current.scanId}`)}
              className="rounded-lg border-2 border-blue-500 px-5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
            >
              {t.openResults}
            </button>
          )}
          <button
            onClick={() => navigate('/doctor-dashboard')}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            {t.back}
          </button>
        </div>
      </main>
    </div>
  );
};

export default FollowUpPage;
