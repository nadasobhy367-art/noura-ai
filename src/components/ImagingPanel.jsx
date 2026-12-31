import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { getDemoStudy } from '../utils/demoData';
import { getHeatMap, HEATMAP_LABELS } from '../data/reportData';

/**
 * The imaging panel on the results page.
 *
 * It shows the study as a radiologist reads it: the image itself with the
 * region marked in the demo data set, and the study facts beside it (modality,
 * body part, laterality, view, study date, patient).
 *
 * It can also lay a sample heat map over the image, the way a radiologist would
 * check that the model looked at the right region. That overlay is drawn for
 * this demo from the demo data set: the detection models in this build do not
 * output a heat map, and the panel says so on its face.
 *
 * Every scan in this published demo uses a synthetic image and sample values
 * from `utils/demoData.js`. They are not model output and not a patient's
 * scan, and the panel says so on its face.
 */
const LABELS = {
  en: {
    title: 'Study image',
    patient: 'Patient',
    patientId: 'Patient ID',
    studyDate: 'Study date',
    modality: 'Modality',
    bodyPart: 'Body part',
    laterality: 'Laterality',
    view: 'View',
    accession: 'Accession',
    markedRegion: 'Region marked in the demo data',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    valuesTitle: 'Sample values in this report',
    valuesNote: 'Read from the demo data set. Not model output.',
    columnValue: 'Value',
    columnWhat: 'What it is',
    columnSource: 'What produced it',
  },
  ar: {
    title: 'صورة الفحص',
    patient: 'المريض',
    patientId: 'رقم المريض',
    studyDate: 'تاريخ الفحص',
    modality: 'نوع الأشعة',
    bodyPart: 'منطقة الجسم',
    laterality: 'الجانب',
    view: 'المشهد',
    accession: 'رقم الفحص',
    markedRegion: 'المنطقة المحددة في ملف البيانات',
    imageNote: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    valuesTitle: 'القيم التجريبية في التقرير',
    valuesNote: 'مقروءة من ملف البيانات التجريبية. مش مخرجات موديل.',
    columnValue: 'القيمة',
    columnWhat: 'إيه هي',
    columnSource: 'إيه اللي أنتجها',
  },
};

const Row = ({ label, value }) =>
  value ? (
    <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 py-1.5 last:border-0">
      <dt className="text-xs uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="text-sm font-semibold text-gray-900 text-end">{value}</dd>
    </div>
  ) : null;

const ImagingPanel = ({ scanId, fallbackPatientName, fallbackPatientId, fallbackDate }) => {
  const { isArabic } = useLanguage();
  const [showHeat, setShowHeat] = useState(false);
  const text = isArabic ? LABELS.ar : LABELS.en;
  const heatText = isArabic ? HEATMAP_LABELS.ar : HEATMAP_LABELS.en;
  const study = getDemoStudy(scanId);
  const heat = getHeatMap(scanId);

  if (!study) return null;

  const ar = isArabic;
  const roi = study.roi;

  return (
    <section
      dir={ar ? 'rtl' : 'ltr'}
      className="mb-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg"
    >
      <div className="grid gap-0 md:grid-cols-2">
        {/* The image, with the marked region and the optional sample heat map */}
        <div className="bg-black p-4 md:p-6">
          {heat && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-300">
                {heatText.toggleLabel}
              </span>
              <div className="inline-flex rounded-full bg-gray-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setShowHeat(false)}
                  aria-pressed={!showHeat}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    showHeat ? 'text-gray-300 hover:text-white' : 'bg-white text-gray-900'
                  }`}
                >
                  {heatText.hide}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHeat(true)}
                  aria-pressed={showHeat}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    showHeat ? 'bg-amber-400 text-amber-950' : 'text-gray-300 hover:text-white'
                  }`}
                >
                  {heatText.show}
                </button>
              </div>
            </div>
          )}

          <div className="relative mx-auto w-full max-w-md">
            <img
              src={`${process.env.PUBLIC_URL}${study.image}`}
              alt={text.title}
              className="w-full rounded-lg"
              style={{ imageRendering: 'auto' }}
            />

            {showHeat && heat && (
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
                style={{ mixBlendMode: 'screen' }}
                aria-hidden="true"
              >
                {heat.blobs.map((blob, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'absolute',
                      left: `${blob.x}%`,
                      top: `${blob.y}%`,
                      width: `${blob.r * 2}%`,
                      aspectRatio: '1 / 1',
                      transform: 'translate(-50%, -50%)',
                      borderRadius: '50%',
                      background: `radial-gradient(circle, rgba(255,64,0,${blob.i}) 0%, rgba(255,176,0,${(blob.i * 0.55).toFixed(2)}) 42%, rgba(255,255,0,0) 74%)`,
                      filter: 'blur(3px)',
                    }}
                  />
                ))}
              </div>
            )}

            <div
              className="pointer-events-none absolute rounded border-2 border-amber-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.18)]"
              style={{
                left: `${roi.x}%`,
                top: `${roi.y}%`,
                width: `${roi.w}%`,
                height: `${roi.h}%`,
              }}
            />
            <span
              className="pointer-events-none absolute -translate-y-full rounded-t bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-amber-950"
              style={{ left: `${roi.x}%`, top: `${roi.y}%` }}
            >
              {text.markedRegion}
            </span>

            {showHeat && heat && (
              <span className="pointer-events-none absolute end-2 top-2 rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-950">
                {heatText.title}
              </span>
            )}
          </div>

          {showHeat && heat && (
            <div className="mt-3 rounded-lg bg-gray-900 p-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-gray-300">
                  {heatText.legendLow}
                </span>
                <span
                  className="h-2 flex-1 rounded-full"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,0,0) 0%, rgba(255,176,0,0.6) 50%, rgba(255,64,0,0.95) 100%)',
                  }}
                />
                <span className="text-[10px] font-semibold text-gray-300">
                  {heatText.legendHigh}
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-gray-300">{heatText.note}</p>
            </div>
          )}

          <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-300">
            {ar ? study.imageNoteAr : study.imageNote}
          </p>
        </div>

        {/* Study facts */}
        <div className="p-5 md:p-6">
          <h3 className="mb-1 text-lg font-bold text-gray-900">{text.title}</h3>
          <p className="mb-4 text-sm text-gray-500">
            {ar ? study.studyLabelAr : study.studyLabel}
          </p>

          <dl className="mb-6">
            <Row label={text.patient} value={study.patientName} />
            <Row label={text.patientId} value={study.patientId} />
            <Row label={text.modality} value={ar ? study.modalityAr : study.modality} />
            <Row label={text.bodyPart} value={ar ? study.bodyPartAr : study.bodyPart} />
            <Row label={text.laterality} value={ar ? study.lateralityAr : study.laterality} />
            <Row label={text.view} value={ar ? study.viewAr : study.view} />
            <Row label={text.studyDate} value={study.studyDate || fallbackDate} />
            <Row label={text.accession} value={study.accession} />
          </dl>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <p className="text-xs font-bold text-amber-950">{text.valuesTitle}</p>
            <p className="mb-2 text-[11px] text-amber-800">{text.valuesNote}</p>
            <table className="w-full text-start text-[11px]">
              <thead>
                <tr className="text-amber-800">
                  <th className="py-1 text-start font-semibold">{text.columnWhat}</th>
                  <th className="py-1 text-start font-semibold">{text.columnValue}</th>
                  <th className="py-1 text-start font-semibold">{text.columnSource}</th>
                </tr>
              </thead>
              <tbody>
                {study.sampleValues.map(row => (
                  <tr key={row.what} className="border-t border-amber-200 align-top">
                    <td className="py-1 pe-2 text-amber-950">{ar ? row.whatAr : row.what}</td>
                    <td className="py-1 pe-2 font-bold text-amber-950">{row.value}</td>
                    <td className="py-1 text-amber-800">{ar ? row.sourceAr : row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ImagingPanel;
