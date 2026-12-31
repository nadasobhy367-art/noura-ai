/**
 * Structured report + heat map + validation status (sample data).
 *
 * A radiologist reads a study in fixed sections: study, modality, finding,
 * comparison to the prior study, impression, recommendation. This module holds
 * that structure for each of the demo studies, plus a sample heat map for the
 * result view and the validation status the project honestly has today.
 *
 * Two things are deliberate and must stay that way:
 *   1. The heat map is a drawn sample overlay, not model output. The detection
 *      models do not produce attention maps in this build.
 *   2. The validation section has NO sensitivity or specificity numbers. Those
 *      numbers do not exist yet: the models have not been validated against
 *      expert radiologist reads. The placeholder stays empty on purpose.
 *
 * Everything here is SAMPLE data. Nothing in it is a clinical result, a
 * diagnosis or medical advice.
 */

const PRELIMINARY = {
  en: 'Preliminary read. This output comes before a radiologist reads the study: it is not a diagnosis, and a qualified radiologist must review the images and write the report.',
  ar: 'قراءة أولية. المخرجات دي بتيجي قبل ما الراديولوجي يقرأ الفحص: مش تشخيص، ولازم راديولوجي مؤهل يراجع الصور ويكتب التقرير.',
};

export const PRELIMINARY_READ = PRELIMINARY;

export const STRUCTURED_REPORT_LABELS = {
  en: {
    title: 'Structured report',
    subtitle: 'The sections a radiologist expects, in order',
    badge: 'Demonstration',
    sections: {
      study: 'Study',
      modality: 'Modality',
      finding: 'Finding',
      comparison: 'Comparison to prior',
      impression: 'Impression',
      recommendation: 'Recommendation',
    },
    noComparison: 'No prior study for this patient in the demo data set, so no comparison is available.',
    sampleNote:
      'Every section below is filled from the demo data set by hand. The detection models do not write this report.',
    openFollowUp: 'Open follow-up comparison',
    backToResults: 'Back to results',
    patient: 'Patient',
    patientId: 'Patient ID',
    studyDate: 'Study date',
    accession: 'Accession',
    modality: 'Modality',
    view: 'View',
    laterality: 'Laterality',
    bodyPart: 'Body part',
  },
  ar: {
    title: 'تقرير منظّم',
    subtitle: 'الأقسام اللي الراديولوجي بيتوقعها، بالترتيب',
    badge: 'عرض توضيحي',
    sections: {
      study: 'الفحص',
      modality: 'نوع الأشعة',
      finding: 'النتيجة',
      comparison: 'المقارنة بالفحص السابق',
      impression: 'الانطباع',
      recommendation: 'التوصية',
    },
    noComparison: 'مفيش فحص سابق للمريض ده في ملف البيانات التجريبية، فمفيش مقارنة متاحة.',
    sampleNote:
      'كل الأقسام اللي تحت متكتوبة بإيد من ملف البيانات التجريبية. موديلات الكشف مش هي اللي بتكتب التقرير ده.',
    openFollowUp: 'افتح مقارنة المتابعة',
    backToResults: 'رجوع للنتائج',
    patient: 'المريض',
    patientId: 'رقم المريض',
    studyDate: 'تاريخ الفحص',
    accession: 'رقم الفحص',
    modality: 'نوع الأشعة',
    view: 'المشهد',
    laterality: 'الجانب',
    bodyPart: 'منطقة الجسم',
  },
};

export const STRUCTURED_REPORTS = {
  101: {
    patientName: 'Mariam Adel',
    patientNameAr: 'مريم عادل',
    patientId: 'PT-2026-001',
    studyDate: '2026-11-18',
    accession: 'ACC-2026-1118-01',
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Left',
    lateralityAr: 'يسار',
    view: 'CC',
    viewAr: 'CC',
    study: {
      en: 'Screening mammogram of the left breast, CC view. Study date 2026-11-18, accession ACC-2026-1118-01.',
      ar: 'ماموجرام فحص للثدي الأيسر، مشهد CC. تاريخ الفحص 2026-11-18، رقم الفحص ACC-2026-1118-01.',
    },
    finding: {
      en: 'One mass in the upper outer quadrant measuring 14 mm, with indistinct margins. A second 4 mm focus sits next to it. Sample detection confidence for this study: 88% (a value in the demo data set, not model output).',
      ar: 'كتلة واحدة في الربع العلوي الخارجي بقياس 14 مم، وحدودها غير واضحة. في تركيز تاني 4 مم جنبها. ثقة الكشف التجريبية للفحص ده: 88% (قيمة في ملف البيانات، مش مخرجات موديل).',
    },
    comparison: {
      en: 'Compared with the mammogram of 2026-05-14 (left breast, CC view): the mass has grown from 8 mm to 14 mm, its margins have become indistinct, and a new 4 mm focus has appeared. The demo data set labels this progression.',
      ar: 'مقارنة بماموجرام 2026-05-14 (الثدي الأيسر، مشهد CC): الكتلة كبرت من 8 مم لـ 14 مم، وحدودها بقت غير واضحة، وظهر تركيز جديد 4 مم. ملف البيانات التجريبية بيسجل ده كتطور.',
    },
    priorPatientId: 'PT-2026-001',
    impression: {
      en: 'Preliminary read only: a growing mass with a new adjacent focus. A radiologist reviews both studies and writes the diagnostic impression.',
      ar: 'قراءة أولية بس: كتلة بتكبر ومعاها تركيز جديد. الراديولوجي بيراجع الفحصين ويكتب الانطباع التشخيصي.',
    },
    recommendation: {
      en: 'Radiologist review of both studies side by side. Sample next step in the demo data set: further imaging of the left breast.',
      ar: 'مراجعة الراديولوجي للفحصين جنب بعض. الخطوة التجريبية التالية في ملف البيانات: تصوير إضافي للثدي الأيسر.',
    },
  },
  102: {
    patientName: 'Mariam Adel',
    patientNameAr: 'مريم عادل',
    patientId: 'PT-2026-001',
    studyDate: '2026-06-03',
    accession: 'ACC-2026-0603-02',
    modality: 'CT',
    modalityAr: 'أشعة مقطعية',
    bodyPart: 'Chest',
    bodyPartAr: 'الصدر',
    laterality: 'Bilateral',
    lateralityAr: 'الجانبين',
    view: 'Axial',
    viewAr: 'محوري',
    study: {
      en: 'Low-dose CT of the chest, axial slice. Study date 2026-06-03, accession ACC-2026-0603-02.',
      ar: 'أشعة مقطعية منخفضة الجرعة على الصدر، مقطع محوري. تاريخ الفحص 2026-06-03، رقم الفحص ACC-2026-0603-02.',
    },
    finding: {
      en: 'One 9 mm nodule in the right lung field. Sample detection confidence for this study: 71% (a value in the demo data set, not model output).',
      ar: 'عقدة واحدة 9 مم في الرئة اليمنى. ثقة الكشف التجريبية للفحص ده: 71% (قيمة في ملف البيانات، مش مخرجات موديل).',
    },
    comparison: null,
    impression: {
      en: 'Preliminary read only: a single 9 mm nodule. A radiologist reviews the images and writes the diagnostic impression.',
      ar: 'قراءة أولية بس: عقدة واحدة 9 مم. الراديولوجي بيراجع الصور ويكتب الانطباع التشخيصي.',
    },
    recommendation: {
      en: 'Radiologist review of the study. Sample next step in the demo data set: a follow-up CT to compare against.',
      ar: 'مراجعة الراديولوجي للفحص. الخطوة التجريبية التالية في ملف البيانات: أشعة مقطعية متابعة للمقارنة.',
    },
  },
  103: {
    patientName: 'Mariam Adel',
    patientNameAr: 'مريم عادل',
    patientId: 'PT-2026-001',
    studyDate: '2026-02-11',
    accession: 'ACC-2026-0211-03',
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Right',
    lateralityAr: 'يمين',
    view: 'MLO',
    viewAr: 'MLO',
    study: {
      en: 'Screening mammogram of the right breast, MLO view. Study date 2026-02-11, accession ACC-2026-0211-03.',
      ar: 'ماموجرام فحص للثدي الأيمن، مشهد MLO. تاريخ الفحص 2026-02-11، رقم الفحص ACC-2026-0211-03.',
    },
    finding: {
      en: 'One 6 mm mass in the lower inner quadrant. Sample detection confidence for this study: 63% (a value in the demo data set, not model output).',
      ar: 'كتلة واحدة 6 مم في الربع السفلي الداخلي. ثقة الكشف التجريبية للفحص ده: 63% (قيمة في ملف البيانات، مش مخرجات موديل).',
    },
    comparison: null,
    impression: {
      en: 'Preliminary read only: a single 6 mm mass. A radiologist reviews the images and writes the diagnostic impression.',
      ar: 'قراءة أولية بس: كتلة واحدة 6 مم. الراديولوجي بيراجع الصور ويكتب الانطباع التشخيصي.',
    },
    recommendation: {
      en: 'Radiologist review of the study. Sample next step in the demo data set: the next screening round.',
      ar: 'مراجعة الراديولوجي للفحص. الخطوة التجريبية التالية في ملف البيانات: جولة الفحص التالية.',
    },
  },
  104: {
    patientName: 'Yasmin Tarek',
    patientNameAr: 'ياسمين طارق',
    patientId: 'PT-2026-002',
    studyDate: '2026-12-02',
    accession: 'ACC-2026-1202-04',
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Right',
    lateralityAr: 'يمين',
    view: 'CC',
    viewAr: 'CC',
    study: {
      en: 'Diagnostic mammogram of the right breast, CC view. Study date 2026-12-02, accession ACC-2026-1202-04.',
      ar: 'ماموجرام تشخيصي للثدي الأيمن، مشهد CC. تاريخ الفحص 2026-12-02، رقم الفحص ACC-2026-1202-04.',
    },
    finding: {
      en: 'One irregular mass measuring 17 mm, with less spiculation than in June. No new findings. Sample detection confidence for this study: 68% (a value in the demo data set, not model output).',
      ar: 'كتلة واحدة غير منتظمة بقياس 17 مم، والتفرعات أقل من يونيو. مفيش نتائج جديدة. ثقة الكشف التجريبية للفحص ده: 68% (قيمة في ملف البيانات، مش مخرجات موديل).',
    },
    comparison: {
      en: 'Compared with the mammogram of 2026-06-02 (right breast, CC view): the mass has gone from 24 mm to 17 mm and the spiculation has decreased. The demo data set labels this regression.',
      ar: 'مقارنة بماموجرام 2026-06-02 (الثدي الأيمن، مشهد CC): الكتلة نزلت من 24 مم لـ 17 مم والتفرعات قلت. ملف البيانات التجريبية بيسجل ده كتحسن.',
    },
    priorPatientId: 'PT-2026-002',
    impression: {
      en: 'Preliminary read only: a mass that measures smaller than the prior study. A radiologist reviews both studies and writes the diagnostic impression.',
      ar: 'قراءة أولية بس: كتلة قياسها أصغر من الفحص السابق. الراديولوجي بيراجع الفحصين ويكتب الانطباع التشخيصي.',
    },
    recommendation: {
      en: 'Radiologist review of both studies side by side. Sample next step in the demo data set: continue the current follow-up interval.',
      ar: 'مراجعة الراديولوجي للفحصين جنب بعض. الخطوة التجريبية التالية في ملف البيانات: الاستمرار على نفس مدة المتابعة.',
    },
  },
  105: {
    patientName: 'Salma Hesham',
    patientNameAr: 'سلمى هشام',
    patientId: 'PT-2026-003',
    studyDate: '2026-12-10',
    accession: 'ACC-2026-1210-05',
    modality: 'Dermoscopy',
    modalityAr: 'تنظير جلدي',
    bodyPart: 'Skin',
    bodyPartAr: 'الجلد',
    laterality: 'Midline',
    lateralityAr: 'وسط',
    view: 'Polarised',
    viewAr: 'مستقطب',
    study: {
      en: 'Dermoscopy of a lesion on the upper back, polarised light. Study date 2026-12-10, accession ACC-2026-1210-05.',
      ar: 'تنظير جلدي لإصابة في أعلى الظهر بإضاءة مستقطبة. تاريخ الفحص 2026-12-10، رقم الفحص ACC-2026-1210-05.',
    },
    finding: {
      en: 'One 11 mm lesion on the upper back. Sample detection confidence for this study: 91% (a value in the demo data set, not model output).',
      ar: 'إصابة واحدة 11 مم في أعلى الظهر. ثقة الكشف التجريبية للفحص ده: 91% (قيمة في ملف البيانات، مش مخرجات موديل).',
    },
    comparison: null,
    impression: {
      en: 'Preliminary read only: a single 11 mm lesion. A radiologist reviews the image and writes the diagnostic impression.',
      ar: 'قراءة أولية بس: إصابة واحدة 11 مم. الراديولوجي بيراجع الصورة ويكتب الانطباع التشخيصي.',
    },
    recommendation: {
      en: 'Radiologist review of the image. Sample next step in the demo data set: a follow-up dermoscopy to compare against.',
      ar: 'مراجعة الراديولوجي للصورة. الخطوة التجريبية التالية في ملف البيانات: تنظير جلدي متابعة للمقارنة.',
    },
  },
  106: {
    patientName: 'Dina Mahmoud',
    patientNameAr: 'دينا محمود',
    patientId: 'PT-2026-004',
    studyDate: '2026-10-07',
    accession: 'ACC-2026-1007-06',
    modality: 'MRI',
    modalityAr: 'رنين مغناطيسي',
    bodyPart: 'Brain',
    bodyPartAr: 'المخ',
    laterality: 'Left',
    lateralityAr: 'يسار',
    view: 'Axial',
    viewAr: 'محوري',
    study: {
      en: 'Brain MRI, axial slice. Study date 2026-10-07, accession ACC-2026-1007-06.',
      ar: 'رنين مغناطيسي على المخ، مقطع محوري. تاريخ الفحص 2026-10-07، رقم الفحص ACC-2026-1007-06.',
    },
    finding: {
      en: 'One 22 mm lesion in the left frontal region, well defined. No new lesions. Sample detection confidence for this study: 84% (a value in the demo data set, not model output).',
      ar: 'إصابة واحدة 22 مم في المنطقة الأمامية اليسرى بحدود واضحة. مفيش إصابات جديدة. ثقة الكشف التجريبية للفحص ده: 84% (قيمة في ملف البيانات، مش مخرجات موديل).',
    },
    comparison: {
      en: 'Compared with the MRI of 2026-04-08: the lesion is 22 mm in both studies and no new lesions have appeared. The demo data set labels this stable.',
      ar: 'مقارنة برنين 2026-04-08: الإصابة 22 مم في الفحصين ومفيش إصابات جديدة ظهرت. ملف البيانات التجريبية بيسجل ده كمستقر.',
    },
    priorPatientId: 'PT-2026-004',
    impression: {
      en: 'Preliminary read only: an unchanged lesion. A radiologist reviews both studies and writes the diagnostic impression.',
      ar: 'قراءة أولية بس: إصابة ما اتغيرتش. الراديولوجي بيراجع الفحصين ويكتب الانطباع التشخيصي.',
    },
    recommendation: {
      en: 'Radiologist review of both studies side by side. Sample next step in the demo data set: continue the current follow-up interval.',
      ar: 'مراجعة الراديولوجي للفحصين جنب بعض. الخطوة التجريبية التالية في ملف البيانات: الاستمرار على نفس مدة المتابعة.',
    },
  },
};

export const getStructuredReport = scanId =>
  scanId === null || scanId === undefined ? null : STRUCTURED_REPORTS[String(scanId)] || null;

/**
 * Sample heat maps for the result view.
 *
 * A radiologist said she would use a heat map to check that the model looked at
 * the right region. This is a drawn overlay for the demo, positioned over the
 * demo's own marked region: it is NOT an attention map produced by the models,
 * which do not output one in this build. The overlay says so on the image.
 *
 * x/y are percentages of the image, r is a radius in percent of the width,
 * i is the peak opacity.
 */
export const HEATMAPS = {
  101: {
    blobs: [
      { x: 65.2, y: 35.7, r: 16, i: 0.9 },
      { x: 70.5, y: 31.5, r: 10, i: 0.55 },
      { x: 60.0, y: 41.0, r: 9, i: 0.4 },
    ],
  },
  102: {
    blobs: [
      { x: 39.1, y: 41.0, r: 13, i: 0.85 },
      { x: 44.5, y: 36.5, r: 8, i: 0.45 },
    ],
  },
  103: {
    blobs: [
      { x: 65.2, y: 35.7, r: 12, i: 0.75 },
      { x: 62.0, y: 39.5, r: 7, i: 0.4 },
    ],
  },
  104: {
    blobs: [
      { x: 65.2, y: 35.7, r: 15, i: 0.85 },
      { x: 69.0, y: 32.0, r: 9, i: 0.5 },
    ],
  },
  105: {
    blobs: [
      { x: 55.1, y: 49.2, r: 22, i: 0.9 },
      { x: 50.0, y: 44.0, r: 12, i: 0.45 },
    ],
  },
  106: {
    blobs: [
      { x: 58.8, y: 38.8, r: 15, i: 0.85 },
      { x: 63.0, y: 34.5, r: 8, i: 0.45 },
    ],
  },
};

export const getHeatMap = scanId =>
  scanId === null || scanId === undefined ? null : HEATMAPS[String(scanId)] || null;

export const HEATMAP_LABELS = {
  en: {
    show: 'Heat map',
    hide: 'Plain image',
    toggleLabel: 'Image view',
    title: 'Sample heat map',
    note: 'An illustrative overlay drawn for this demo from the demo data set. The detection models do not output a heat map in this build, so this is not model output.',
    legendLow: 'Lower',
    legendHigh: 'Higher',
    what: 'Where the model looked',
    whatNote: 'Sample overlay, for the workflow only.',
  },
  ar: {
    show: 'خريطة حرارية',
    hide: 'الصورة الأصلية',
    toggleLabel: 'طريقة العرض',
    title: 'خريطة حرارية تجريبية',
    note: 'طبقة مرسومة للعرض من ملف البيانات التجريبية. موديلات الكشف مش بتطلع خريطة حرارية في النسخة دي، فالطبقة مش مخرجات موديل.',
    legendLow: 'أقل',
    legendHigh: 'أكثر',
    what: 'فين الموديل بص',
    whatNote: 'طبقة تجريبية، لتدفق العمل بس.',
  },
};

/**
 * Validation status.
 *
 * The radiologist said she would only fully trust the model once she saw
 * sensitivity and specificity compared against an expert radiologist. Those
 * figures do not exist. This is the honest, deliberately empty place for them.
 */
export const VALIDATION_STATUS = {
  en: {
    title: 'Validation status',
    badge: 'Not validated',
    lead:
      'No clinician has reviewed these outputs, and the models have not been compared against expert radiologist reads, so there is no sensitivity or specificity figure. What the book does report is the training and test results below, on public research datasets.',
    resultsTitle: 'What the book does measure',
    resultsNote:
      'Table 2.7 of the project book, with the size of each held-out test split from Tables 2.1 to 2.4. Training and test results on public research datasets, not clinical validation.',
    resultsCols: {
      model: 'Model',
      precision: 'Precision',
      recall: 'Recall',
      map50: 'mAP@0.5',
      map5095: 'mAP@0.5:0.95',
      test: 'Test images',
    },
    results: [
      { model: 'Brain (MRI)', precision: '0.88353', recall: '0.84795', map50: '0.86285', map5095: '0.64844', test: '50' },
      { model: 'Lung (CT)', precision: '0.80821', recall: '0.78511', map50: '0.86221', map5095: '0.55835', test: '289' },
      { model: 'Breast (ultrasound)', precision: '0.84091', recall: '0.77759', map50: '0.77246', map5095: '0.51111', test: '194' },
      { model: 'Skin (dermoscopy)', precision: '0.75112', recall: '0.65767', map50: '0.67801', map5095: '0.41695', test: '160' },
    ],
    missingTitle: 'Still not measured',
    rows: [
      { label: 'Sensitivity', value: 'Not measured' },
      { label: 'Specificity', value: 'Not measured' },
      { label: 'Compared against expert radiologist reads', value: 'Not done' },
      { label: 'Held-out test split defined in the book', value: 'Brain 50 · skin 160 · breast 194 · lung 289' },
      { label: 'Per-modality results (breast, lung, skin, brain)', value: 'Measured, Table 2.7 above' },
    ],
    emptyNote: 'The rows that say "Not measured" stay that way. Putting a number in them would be inventing it.',
    nextTitle: 'What would be needed next',
    next: [
      'A test set large enough for the number to mean something: the current splits are 50 images (brain), 160 (skin), 194 (breast) and 289 (lung), taken from the same public datasets the models were trained on.',
      'Every case in that set read independently by more than one expert radiologist, with disagreements resolved and recorded.',
      'Sensitivity, specificity and confidence intervals reported per modality, next to the radiologists\' own reads.',
      'The same numbers re-measured on images from a different site, to show the models hold up outside one data set.',
    ],
    foot: 'Until that work is done, this is a research prototype. The output is a preliminary read for a radiologist, not a diagnosis.',
  },
  ar: {
    title: 'حالة التحقق',
    badge: 'غير مُتحقَّق منه',
    lead:
      'الموديلات في المشروع ده ما اتحققتش ضد قراءات راديولوجيين خبراء، ومفيش طبيب راجع المخرجات دي، فمفيش رقم حساسية أو تخصص. اللي الكتاب بيذكره فعلًا هو نتائج التدريب والاختبار اللي تحت، على مجموعات بيانات بحثية متاحة.',
    resultsTitle: 'اللي الكتاب بيقيسه فعلًا',
    resultsNote:
      'الجدول 2.7 من كتاب المشروع، مع حجم كل تقسيمة اختبار من الجداول 2.1 لـ 2.4. نتائج تدريب واختبار على مجموعات بيانات بحثية متاحة، مش تحقق إكلينيكي.',
    resultsCols: {
      model: 'الموديل',
      precision: 'الدقة',
      recall: 'الاستدعاء',
      map50: 'mAP@0.5',
      map5095: 'mAP@0.5:0.95',
      test: 'صور الاختبار',
    },
    results: [
      { model: 'المخ (رنين)', precision: '0.88353', recall: '0.84795', map50: '0.86285', map5095: '0.64844', test: '50' },
      { model: 'الرئة (مقطعية)', precision: '0.80821', recall: '0.78511', map50: '0.86221', map5095: '0.55835', test: '289' },
      { model: 'الثدي (موجات فوق صوتية)', precision: '0.84091', recall: '0.77759', map50: '0.77246', map5095: '0.51111', test: '194' },
      { model: 'الجلد (تصوير جلدي مجهري)', precision: '0.75112', recall: '0.65767', map50: '0.67801', map5095: '0.41695', test: '160' },
    ],
    missingTitle: 'لسه ما اتقاسش',
    rows: [
      { label: 'الحساسية (Sensitivity)', value: 'ما اتقاستش' },
      { label: 'التخصص (Specificity)', value: 'ما اتقاسش' },
      { label: 'مقارنة بقراءات راديولوجي خبير', value: 'ما اتعملتش' },
      { label: 'تقسيمة اختبار محجوزة، مذكورة في الكتاب', value: 'مخ 50 · جلد 160 · ثدي 194 · رئة 289' },
      { label: 'نتائج لكل نوع أشعة (ثدي، رئة، جلد، مخ)', value: 'اتقاست، الجدول 2.7 فوق' },
    ],
    emptyNote: 'الصفوف اللي مكتوب فيها «ما اتقاستش» بتفضل زي ما هي. لو حطينا فيها رقم يبقى إحنا بنخترعه.',
    nextTitle: 'المطلوب بعد كده',
    next: [
      'مجموعة اختبار كبيرة كفاية إن الرقم يبقى له معنى: التقسيمات الحالية 50 صورة (مخ)، 160 (جلد)، 194 (ثدي)، و289 (رئة)، وكلها من نفس مجموعات البيانات العامة اللي الموديلات اتدربت عليها.',
      'كل حالة فيها تتراجع بشكل مستقل من أكتر من راديولوجي خبير، والاختلافات تتحل وتتسجل.',
      'الحساسية والتخصص وفواصل الثقة تتطلع لكل نوع أشعة، جنب قراءات الراديولوجيين نفسهم.',
      'نفس الأرقام تتقاس تاني على صور من مكان تاني، لإثبات إن الموديل بيمسك بره مجموعة بيانات واحدة.',
    ],
    foot: 'لحد ما الشغل ده يتم، ده نموذج بحثي. المخرجات قراءة أولية للراديولوجي، مش تشخيص.',
  },
};
