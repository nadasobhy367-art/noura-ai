import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import DemoNotice from '../components/DemoNotice';
import PreliminaryReadNotice from '../components/PreliminaryReadNotice';
import ValidationStatus from '../components/ValidationStatus';
import {
  STRUCTURED_REPORTS,
  STRUCTURED_REPORT_LABELS,
  getStructuredReport,
} from '../data/reportData';
import { hasFollowUp } from '../data/followUpData';

/**
 * Structured report.
 *
 * The sections a radiologist expects, in the order she expects them: study,
 * modality, finding, comparison to the prior study, impression, recommendation.
 * A report with no prior study says so instead of leaving the section blank.
 *
 * The text is filled from the demo data set by hand; the detection models do
 * not write it. The page says so, marks itself a demonstration, opens with the
 * preliminary-read line, and carries the empty validation table.
 */

const TEXT = {
  en: {
    pageTitle: 'Structured report',
    back: 'Back to results',
    chooser: 'Choose a study',
    chooserNote: 'Every study in the demo data set, with a structured report.',
    missing: 'No structured report for that study. Pick one of the demo studies below.',
    sectionsTitle: 'Report sections',
    sampleNote:
      'Filled by hand from the demo data set. The detection models do not write this report, and nothing here is a diagnosis.',
    openFollowUp: 'Open follow-up comparison',
    openResults: 'Open the results view',
    patient: 'Patient',
    patientId: 'Patient ID',
    studyDate: 'Study date',
    accession: 'Accession',
    modality: 'Modality',
    bodyPart: 'Body part',
    laterality: 'Laterality',
    view: 'View',
    reportFor: 'Report for',
    foot: 'Sample data from a research prototype (a graduation project). Not a clinical result, not a diagnosis, not a medical device.',
  },
  ar: {
    pageTitle: 'تقرير منظّم',
    back: 'رجوع للنتائج',
    chooser: 'اختار فحص',
    chooserNote: 'كل الفحوصات في ملف البيانات التجريبية، ومعاها تقرير منظّم.',
    missing: 'مفيش تقرير منظّم للفحص ده. اختار فحص من الفحوصات التجريبية تحت.',
    sectionsTitle: 'أقسام التقرير',
    sampleNote:
      'متكتوب بإيد من ملف البيانات التجريبية. موديلات الكشف مش هي اللي بتكتب التقرير، ومفيش هنا تشخيص.',
    openFollowUp: 'افتح مقارنة المتابعة',
    openResults: 'افتح شاشة النتائج',
    patient: 'المريض',
    patientId: 'رقم المريض',
    studyDate: 'تاريخ الفحص',
    accession: 'رقم الفحص',
    modality: 'نوع الأشعة',
    bodyPart: 'منطقة الجسم',
    laterality: 'الجانب',
    view: 'المشهد',
    reportFor: 'تقرير عن',
    foot: 'بيانات تجريبية من نموذج بحثي (مشروع تخرج). مش نتيجة طبية، ولا تشخيص، ولا جهاز طبي.',
  },
};

const SECTION_ORDER = ['study', 'modality', 'finding', 'comparison', 'impression', 'recommendation'];

const formatDate = value => {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const StructuredReportPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isArabic } = useLanguage();
  const text = isArabic ? STRUCTURED_REPORT_LABELS.ar : STRUCTURED_REPORT_LABELS.en;
  const t = isArabic ? TEXT.ar : TEXT.en;

  const scanId = new URLSearchParams(location.search).get('scan');
  const report = getStructuredReport(scanId);
  const studies = Object.entries(STRUCTURED_REPORTS);

  const sectionBody = key => {
    if (key === 'modality') {
      const modality = isArabic ? report.modalityAr : report.modality;
      const bodyPart = isArabic ? report.bodyPartAr : report.bodyPart;
      const laterality = isArabic ? report.lateralityAr : report.laterality;
      const view = isArabic ? report.viewAr : report.view;
      return `${modality} · ${bodyPart} · ${laterality} · ${view}`;
    }
    if (key === 'comparison') {
      if (!report.comparison) return text.noComparison;
      return isArabic ? report.comparison.ar : report.comparison.en;
    }
    const value = report[key];
    if (!value) return '—';
    return isArabic ? value.ar : value.en;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-blue-50">
      <header className="border-b border-gray-200 bg-white pt-14 shadow-sm md:pt-0">
        <div className="container mx-auto px-4 py-4 md:pr-60">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600">
                <span className="text-lg text-white">📄</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{t.pageTitle}</h1>
                <p className="text-xs text-gray-500">{text.subtitle}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-amber-950 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-50">
                {text.badge}
              </span>
              <button
                onClick={() => navigate(scanId ? `/results?scan=${scanId}` : '/doctor-dashboard')}
                className="rounded-lg border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
              >
                ← {t.back}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6">
          <DemoNotice />
        </div>

        <PreliminaryReadNotice className="mb-6" />

        {!report && (
          <section
            dir={isArabic ? 'rtl' : 'ltr'}
            className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-lg"
          >
            <h2 className="mb-1 text-lg font-bold text-gray-900">{t.chooser}</h2>
            <p className="mb-3 text-sm text-gray-600">{t.missing}</p>
            <div className="flex flex-wrap gap-2">
              {studies.map(([id, entry]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(`/report?scan=${id}`)}
                  className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-start text-sm text-gray-800 hover:border-blue-300 hover:bg-blue-50"
                >
                  <span className="block font-bold">
                    {isArabic ? entry.patientNameAr : entry.patientName}
                  </span>
                  <span className="block text-[11px] text-gray-500">
                    {formatDate(entry.studyDate)} · {isArabic ? entry.modalityAr : entry.modality}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {report && (
          <>
            {/* Report head */}
            <section
              dir={isArabic ? 'rtl' : 'ltr'}
              className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3">
                <h2 className="text-lg font-bold text-gray-900">
                  {t.reportFor}{' '}
                  {isArabic ? report.patientNameAr : report.patientName}
                </h2>
                <span className="text-xs font-semibold text-gray-600">{report.patientId}</span>
              </div>
              <dl className="grid grid-cols-1 gap-x-6 px-4 py-3 text-sm sm:grid-cols-2">
                <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-1.5">
                  <dt className="text-xs uppercase tracking-wide text-gray-500">
                    {text.studyDate}
                  </dt>
                  <dd className="font-semibold text-gray-900">{formatDate(report.studyDate)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-1.5">
                  <dt className="text-xs uppercase tracking-wide text-gray-500">
                    {text.accession}
                  </dt>
                  <dd className="font-semibold text-gray-900">{report.accession}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-1.5">
                  <dt className="text-xs uppercase tracking-wide text-gray-500">
                    {text.modality}
                  </dt>
                  <dd className="font-semibold text-gray-900">
                    {isArabic ? report.modalityAr : report.modality}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-1.5">
                  <dt className="text-xs uppercase tracking-wide text-gray-500">
                    {text.bodyPart} · {text.laterality} · {text.view}
                  </dt>
                  <dd className="text-end font-semibold text-gray-900">
                    {(isArabic ? report.bodyPartAr : report.bodyPart) +
                      ' · ' +
                      (isArabic ? report.lateralityAr : report.laterality) +
                      ' · ' +
                      (isArabic ? report.viewAr : report.view)}
                  </dd>
                </div>
              </dl>
            </section>

            {/* The fixed sections */}
            <section
              dir={isArabic ? 'rtl' : 'ltr'}
              aria-label={t.sectionsTitle}
              className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg"
            >
              <div className="border-b border-gray-200 px-4 py-3">
                <h2 className="text-lg font-bold text-gray-900">{t.sectionsTitle}</h2>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">{t.sampleNote}</p>
              </div>
              <ol className="divide-y divide-gray-100">
                {SECTION_ORDER.map((key, index) => (
                  <li key={key} className="px-4 py-4">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-800">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-xs font-black uppercase tracking-wide text-gray-500">
                          {text.sections[key]}
                        </h3>
                        <p
                          className={`mt-1 text-sm leading-relaxed ${
                            key === 'comparison' && !report.comparison
                              ? 'font-medium text-amber-800'
                              : 'text-gray-800'
                          }`}
                        >
                          {sectionBody(key)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Ways on */}
            <div className="mb-6 flex flex-wrap gap-3">
              {report.priorPatientId && hasFollowUp(report.priorPatientId) && (
                <button
                  onClick={() => navigate(`/follow-up?patient=${report.priorPatientId}`)}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {t.openFollowUp} →
                </button>
              )}
              <button
                onClick={() => navigate(`/results?scan=${scanId}`)}
                className="rounded-lg border-2 border-blue-500 px-5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
              >
                {t.openResults}
              </button>
            </div>

            {/* The honest empty place for the numbers that do not exist */}
            <ValidationStatus className="mb-6" />

            <p className="rounded-xl border border-gray-200 bg-white/70 px-4 py-3 text-xs leading-relaxed text-gray-600">
              {t.foot}
            </p>
          </>
        )}
      </main>
    </div>
  );
};

export default StructuredReportPage;
