import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { renderWindow } from '../utils/dicomReader';

/**
 * A DICOM study as the reader sees it.
 *
 * Two ways in:
 *  - `dicom`: the result of readDicomFile(), with the header tags and the pixel
 *    data, so the panel can redraw the image at a different window.
 *  - `meta` + `imageSrc`: the header tags and an already rendered image, for a
 *    study read earlier (the results page).
 *
 * Everything shown here comes from the file itself. The panel says so, and says
 * when the build cannot read something, instead of filling the gap with sample
 * values.
 */
const LABELS = {
  en: {
    title: 'DICOM study',
    subtitle: 'Read from the file in this browser',
    patient: 'Patient',
    patientId: 'Patient ID',
    sex: 'Sex',
    modality: 'Modality',
    bodyPart: 'Body part',
    studyDate: 'Study date',
    studyTime: 'Study time',
    studyDescription: 'Study description',
    series: 'Series',
    accession: 'Accession',
    imageSize: 'Image size',
    bitDepth: 'Bits stored',
    photometric: 'Photometric',
    transferSyntax: 'Transfer syntax',
    fileSize: 'File size',
    frames: 'Frames',
    windowTitle: 'Window',
    windowCenter: 'Centre',
    windowWidth: 'Width',
    resetWindow: 'Reset to the file values',
    autoWindow: 'The file declares no window, so this one spans the image.',
    invert: 'Invert greyscale',
    unknown: 'Not in the file',
    readNote:
      'Header tags and pixel data read from this file in the browser. The image is the file’s own pixel data, not a sample picture.',
    multiFrame: 'Multi-frame file: frame 1 is shown.',
    windowNote:
      'Window and level work on the pixel data itself, the way a viewing station does it.',
    noModel:
      'No detection model runs on this published build, so no finding is drawn on this image.',
    error: 'Could not draw the image',
  },
  ar: {
    title: 'فحص DICOM',
    subtitle: 'مقروء من الملف في المتصفح',
    patient: 'المريض',
    patientId: 'رقم المريض',
    sex: 'النوع',
    modality: 'نوع الأشعة',
    bodyPart: 'منطقة الجسم',
    studyDate: 'تاريخ الفحص',
    studyTime: 'وقت الفحص',
    studyDescription: 'وصف الفحص',
    series: 'السلسلة',
    accession: 'رقم الفحص',
    imageSize: 'حجم الصورة',
    bitDepth: 'عمق البتات',
    photometric: 'تفسير الصورة',
    transferSyntax: 'صيغة الترميز',
    fileSize: 'حجم الملف',
    frames: 'عدد المقاطع',
    windowTitle: 'النافذة',
    windowCenter: 'المركز',
    windowWidth: 'العرض',
    resetWindow: 'رجّع لقيم الملف',
    autoWindow: 'الملف مش محدد نافذة، فالنافذة دي بتغطي الصورة كلها.',
    invert: 'اعكس التدرج الرمادي',
    unknown: 'مش موجود في الملف',
    readNote:
      'البيانات الوصفية والبكسلات مقروءة من الملف ده جوه المتصفح. الصورة هي بكسلات الملف نفسه، مش صورة تجريبية.',
    multiFrame: 'الملف فيه أكتر من مقطع: بنعرض المقطع الأول.',
    windowNote: 'النافذة والمستوى بيشتغلوا على البكسلات نفسها، زي محطة عرض الأشعة.',
    noModel: 'مفيش موديل كشف شغال على النسخة المنشورة دي، فمفيش نتيجة مرسومة على الصورة.',
    error: 'مش قادر يرسم الصورة',
  },
};

const formatSize = bytes => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const Row = ({ label, value }) =>
  value ? (
    <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 py-1.5 last:border-0">
      <dt className="text-xs uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="max-w-[60%] break-words text-end text-sm font-semibold text-gray-900">
        {value}
      </dd>
    </div>
  ) : null;

const DicomStudyCard = ({ dicom, meta, imageSrc, fileSize, fileName, layout = 'split' }) => {
  const { isArabic } = useLanguage();
  const text = isArabic ? LABELS.ar : LABELS.en;

  const facts = dicom?.meta || meta || {};
  const pixel = dicom?.pixel || null;
  const startCenter = dicom?.window?.center ?? 0;
  const startWidth = dicom?.window?.width ?? 1;

  const [center, setCenter] = useState(startCenter);
  const [width, setWidth] = useState(startWidth);
  const [invert, setInvert] = useState(false);
  const [image, setImage] = useState(dicom?.imageDataUrl || imageSrc || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setCenter(startCenter);
    setWidth(startWidth);
    setImage(dicom?.imageDataUrl || imageSrc || '');
  }, [dicom, imageSrc, startCenter, startWidth]);

  useEffect(() => {
    if (!pixel) return;
    try {
      setImage(renderWindow(pixel, center, width, invert));
      setError('');
    } catch (drawError) {
      setError(drawError.message || text.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixel, center, width, invert]);

  const windowBounds = useMemo(() => {
    if (!pixel) return null;
    const values = pixel.samples;
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < values.length; i += 1) {
      const value = values[i] * pixel.rescaleSlope + pixel.rescaleIntercept;
      if (value < min) min = value;
      if (value > max) max = value;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
    return { min: Math.floor(min), max: Math.ceil(max) };
  }, [pixel]);

  const frames = Number(facts.numberOfFrames) || 1;

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg"
    >
      <div
        className={layout === 'stacked' ? 'grid grid-cols-1 gap-0' : 'grid gap-0 md:grid-cols-2'}
      >
        <div className="bg-black p-4 md:p-6">
          {image ? (
            <img
              src={image}
              alt={text.title}
              className="mx-auto w-full max-w-md rounded-lg"
              style={{ imageRendering: 'pixelated' }}
            />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg bg-gray-900 text-sm text-gray-300">
              {error || text.error}
            </div>
          )}

          {pixel && (
            <div className="mt-4 rounded-lg bg-gray-900 p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-300">
                {text.windowTitle}
              </p>
              <label className="mb-2 block text-[11px] text-gray-300">
                {text.windowCenter}:{' '}
                <span className="font-bold text-white">{Math.round(center)}</span>
                <input
                  type="range"
                  min={windowBounds ? windowBounds.min : -2000}
                  max={windowBounds ? windowBounds.max : 3000}
                  value={center}
                  onChange={event => setCenter(Number(event.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </label>
              <label className="mb-2 block text-[11px] text-gray-300">
                {text.windowWidth}:{' '}
                <span className="font-bold text-white">{Math.round(width)}</span>
                <input
                  type="range"
                  min={1}
                  max={windowBounds ? Math.max(2, windowBounds.max - windowBounds.min) : 4000}
                  value={width}
                  onChange={event => setWidth(Number(event.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCenter(startCenter);
                    setWidth(startWidth);
                  }}
                  className="rounded-full bg-gray-800 px-3 py-1 text-[11px] font-semibold text-gray-200 hover:bg-gray-700"
                >
                  {text.resetWindow}
                </button>
                <label className="flex items-center gap-2 text-[11px] text-gray-300">
                  <input
                    type="checkbox"
                    checked={invert}
                    onChange={event => setInvert(event.target.checked)}
                    className="accent-amber-400"
                  />
                  {text.invert}
                </label>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-gray-400">{text.windowNote}</p>
            </div>
          )}

          <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-300">
            {facts.windowCenter === null || facts.windowCenter === undefined
              ? text.autoWindow
              : text.readNote}
          </p>
          {frames > 1 && (
            <p className="mt-1 text-center text-[11px] leading-relaxed text-amber-300">
              {text.multiFrame}
            </p>
          )}
        </div>

        <div className="p-5 md:p-6">
          <h3 className="mb-1 text-lg font-bold text-gray-900">{text.title}</h3>
          <p className="mb-4 text-sm text-gray-500">
            {text.subtitle}
            {fileName ? ` · ${fileName}` : ''}
          </p>

          <dl className="mb-5">
            <Row label={text.patient} value={facts.patientName} />
            <Row label={text.patientId} value={facts.patientId} />
            <Row label={text.sex} value={facts.patientSex} />
            <Row label={text.modality} value={facts.modality} />
            <Row label={text.bodyPart} value={facts.bodyPart} />
            <Row label={text.studyDate} value={facts.studyDate} />
            <Row label={text.studyTime} value={facts.studyTime} />
            <Row label={text.studyDescription} value={facts.studyDescription} />
            <Row label={text.series} value={facts.seriesDescription || facts.seriesNumber} />
            <Row label={text.accession} value={facts.accession} />
            <Row
              label={text.imageSize}
              value={facts.rows && facts.columns ? `${facts.columns} × ${facts.rows}` : ''}
            />
            <Row
              label={text.bitDepth}
              value={facts.bitsStored ? `${facts.bitsStored} of ${facts.bitsAllocated}` : ''}
            />
            <Row label={text.photometric} value={facts.photometric} />
            <Row label={text.transferSyntax} value={facts.transferSyntax} />
            <Row label={text.frames} value={frames > 1 ? String(frames) : ''} />
            <Row label={text.fileSize} value={formatSize(dicom?.fileSize || fileSize)} />
          </dl>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
            <p className="text-[11px] leading-relaxed text-blue-900">{text.readNote}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-blue-800">{text.noModel}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DicomStudyCard;
