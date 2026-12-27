import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

/**
 * What this published build is.
 *
 * GitHub Pages serves the React front end only. The detection models run in
 * the local Python service, so on the published build an uploaded image is
 * never analysed and no prediction is produced. This notice says that plainly
 * in both of the app's languages, so an empty result reads as a demo, not as
 * a fault in the system.
 */
export const DEMO_NOTICE_STRINGS = {
  en: {
    badge: 'Interface demo',
    title: 'This published build is the interface only, not the detection system',
    body: 'It runs on sample data. The detection models are not running on this site, so an image uploaded here is not analysed and no prediction is produced. The trained models (YOLOv8 / YOLOv11 for breast, lung, skin and brain images) run locally on the project machine, where these same screens call them directly.',
    foot: 'The screens, roles and flow are the real application; the records you see are sample records. Nothing here is a clinical result or medical advice.',
    short: 'Demo build: uploads here are saved as sample records and are not analysed.',
  },
  ar: {
    badge: 'عرض للواجهة',
    title: 'النسخة المنشورة دي واجهة التطبيق بس، مش نظام الكشف نفسه',
    body: 'بتشتغل على بيانات تجريبية. موديلات الكشف مش شغالة على الموقع ده، فأي صورة تترفع هنا مش بتتحلل ومفيش نتيجة بتطلع منها. الموديلات المدرَّبة (YOLOv8 / YOLOv11 لصور الثدي والرئة والجلد والمخ) بتشتغل محليًا على جهاز المشروع، ونفس الشاشات دي بتناديها من هناك.',
    foot: 'الشاشات والصلاحيات وتدفق العمل هي التطبيق الحقيقي، لكن السجلات اللي بتشوفها بيانات تجريبية. مفيش هنا نتيجة طبية ولا نصيحة طبية.',
    short: 'نسخة تجريبية: أي رفع هنا بيتحفظ كسجل تجريبي ومش بيتحلل.',
  },
};

/**
 * variant="card"  - the full notice, for the top of a page.
 * variant="line"  - one short sentence, for next to a control.
 */
const DemoNotice = ({ variant = 'card', className = '' }) => {
  const { isArabic } = useLanguage();
  const text = isArabic ? DEMO_NOTICE_STRINGS.ar : DEMO_NOTICE_STRINGS.en;

  if (variant === 'line') {
    return (
      <p
        dir={isArabic ? 'rtl' : 'ltr'}
        className={`rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ${className}`}
      >
        <span className="me-2 rounded bg-amber-950 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-50">
          {text.badge}
        </span>
        {text.short}
      </p>
    );
  }

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      role="note"
      aria-label={text.badge}
      className={`rounded-2xl border border-amber-300 bg-amber-50 p-4 text-start md:p-5 ${className}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
        <span className="shrink-0 self-start rounded bg-amber-950 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-50 sm:mt-0.5">
          {text.badge}
        </span>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-amber-950 md:text-base">{text.title}</h2>
          <p className="text-sm leading-relaxed text-amber-900">{text.body}</p>
          <p className="text-xs leading-relaxed text-amber-800">{text.foot}</p>
        </div>
      </div>
    </section>
  );
};

export default DemoNotice;
