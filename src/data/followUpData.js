/**
 * Follow-up comparison (sample data).
 *
 * A radiologist reviewing a follow-up does not read one study in isolation: she
 * puts the current study next to the prior one and judges whether the finding
 * has grown, shrunk or stayed the same. This module holds three worked examples
 * of that comparison for the demo.
 *
 * Everything in here is SAMPLE data typed into this file. The detection models
 * do not compare studies, do not compute the deltas and do not produce the
 * progression label. The follow-up screen says so on its face.
 *
 * The three examples cover the three outcomes the screen can show:
 *   PT-2026-001  Mariam Adel   progression  (finding grew, a new focus appeared)
 *   PT-2026-002  Yasmin Tarek  regression   (finding shrank)
 *   PT-2026-004  Dina Mahmoud  stable       (no measurable change)
 */

const IMAGE_NOTE = 'Synthetic sample image generated for this demo. Not a patient scan.';
const IMAGE_NOTE_AR = 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.';

const SAMPLE_LESION_NOTE = 'Sample finding from the demo data set.';
const SAMPLE_LESION_NOTE_AR = 'نتيجة تجريبية من ملف البيانات.';

export const FOLLOW_UP_CASES = [
  {
    patientId: 'PT-2026-001',
    patientName: 'Mariam Adel',
    patientNameAr: 'مريم عادل',
    age: 34,
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Left',
    lateralityAr: 'يسار',
    view: 'CC',
    viewAr: 'CC',
    intervalDays: 188,
    comparable: true,
    prior: {
      studyDate: '2026-05-14',
      accession: 'ACC-2026-0514-11',
      image: '/assets/samples/mammogram-cc.jpg',
      roi: { x: 60.2, y: 30.5, w: 9.5, h: 9.8 },
      lesion: {
        sizeMm: 8,
        count: 1,
        margins: 'Circumscribed',
        marginsAr: 'حدودها واضحة',
        description: 'One oval mass in the upper outer quadrant.',
        descriptionAr: 'كتلة بيضاوية واحدة في الربع العلوي الخارجي.',
      },
    },
    current: {
      studyDate: '2026-11-18',
      accession: 'ACC-2026-1118-01',
      scanId: 101,
      image: '/assets/samples/mammogram-cc.jpg',
      roi: { x: 58.6, y: 28.9, w: 13.3, h: 13.7 },
      lesion: {
        sizeMm: 14,
        count: 2,
        margins: 'Now indistinct',
        marginsAr: 'بقت غير واضحة الحدود',
        description:
          'The same mass has enlarged, its margins are now indistinct, and a second 4 mm focus sits next to it.',
        descriptionAr:
          'نفس الكتلة كبرت، وحدودها بقت غير واضحة، وظهر تركيز تاني 4 مم جنبها.',
      },
    },
    rows: [
      {
        what: 'Largest finding size',
        whatAr: 'أكبر حجم للإصابة',
        prior: '8 mm',
        current: '14 mm',
        delta: '+6 mm (+75%)',
        deltaAr: '+6 مم (+75%)',
      },
      {
        what: 'Number of findings',
        whatAr: 'عدد النتائج',
        prior: '1',
        current: '2',
        delta: '+1',
        deltaAr: '+1',
      },
      {
        what: 'Margins',
        whatAr: 'الحدود',
        prior: 'Circumscribed',
        priorAr: 'واضحة',
        current: 'Indistinct',
        currentAr: 'غير واضحة',
        delta: 'Changed',
        deltaAr: 'اتغيرت',
      },
    ],
    change: 'progression',
    changeNote:
      'The finding has grown and a new focus has appeared, so the demo data set labels this follow-up as progression.',
    changeNoteAr:
      'الإصابة كبرت وظهر تركيز جديد، فملف البيانات التجريبية بيسجل المتابعة دي كتطور (progression).',
  },
  {
    patientId: 'PT-2026-002',
    patientName: 'Yasmin Tarek',
    patientNameAr: 'ياسمين طارق',
    age: 47,
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Right',
    lateralityAr: 'يمين',
    view: 'CC',
    viewAr: 'CC',
    intervalDays: 183,
    comparable: true,
    prior: {
      studyDate: '2026-06-02',
      accession: 'ACC-2026-0602-12',
      image: '/assets/samples/mammogram-cc.jpg',
      roi: { x: 56.8, y: 27.4, w: 15.5, h: 16.2 },
      lesion: {
        sizeMm: 24,
        count: 1,
        margins: 'Irregular, spiculated',
        marginsAr: 'غير منتظمة ومتفرعة',
        description: 'One irregular spiculated mass.',
        descriptionAr: 'كتلة واحدة غير منتظمة وبتفرعات.',
      },
    },
    current: {
      studyDate: '2026-12-02',
      accession: 'ACC-2026-1202-04',
      scanId: 104,
      image: '/assets/samples/mammogram-cc.jpg',
      roi: { x: 58.6, y: 28.9, w: 13.3, h: 13.7 },
      lesion: {
        sizeMm: 17,
        count: 1,
        margins: 'Irregular, less spiculated',
        marginsAr: 'غير منتظمة، والتفرعات أقل',
        description: 'The same mass now measures smaller. No new findings.',
        descriptionAr: 'نفس الكتلة قياسها بقى أصغر. مفيش نتائج جديدة.',
      },
    },
    rows: [
      {
        what: 'Largest finding size',
        whatAr: 'أكبر حجم للإصابة',
        prior: '24 mm',
        current: '17 mm',
        delta: '−7 mm (−29%)',
        deltaAr: '−7 مم (−29%)',
      },
      {
        what: 'Number of findings',
        whatAr: 'عدد النتائج',
        prior: '1',
        current: '1',
        delta: '0',
        deltaAr: '0',
      },
      {
        what: 'Margins',
        whatAr: 'الحدود',
        prior: 'Irregular, spiculated',
        priorAr: 'غير منتظمة ومتفرعة',
        current: 'Irregular, less spiculated',
        currentAr: 'غير منتظمة، وتفرعات أقل',
        delta: 'Changed',
        deltaAr: 'اتغيرت',
      },
    ],
    change: 'regression',
    changeNote:
      'The finding measures smaller than it did in June, so the demo data set labels this follow-up as regression.',
    changeNoteAr:
      'حجم الإصابة بقى أصغر من يونيو، فملف البيانات التجريبية بيسجل المتابعة دي كتحسن (regression).',
  },
  {
    patientId: 'PT-2026-004',
    patientName: 'Dina Mahmoud',
    patientNameAr: 'دينا محمود',
    age: 52,
    modality: 'MRI',
    modalityAr: 'رنين مغناطيسي',
    bodyPart: 'Brain',
    bodyPartAr: 'المخ',
    laterality: 'Left',
    lateralityAr: 'يسار',
    view: 'Axial',
    viewAr: 'محوري',
    intervalDays: 182,
    comparable: true,
    prior: {
      studyDate: '2026-04-08',
      accession: 'ACC-2026-0408-06',
      image: '/assets/samples/brain-mri-axial.jpg',
      roi: { x: 52.0, y: 31.6, w: 13.6, h: 14.5 },
      lesion: {
        sizeMm: 22,
        count: 1,
        margins: 'Well defined',
        marginsAr: 'حدودها واضحة',
        description: 'One lesion in the left frontal region.',
        descriptionAr: 'إصابة واحدة في المنطقة الأمامية اليسرى.',
      },
    },
    current: {
      studyDate: '2026-10-07',
      accession: 'ACC-2026-1007-06',
      scanId: 106,
      image: '/assets/samples/brain-mri-axial.jpg',
      roi: { x: 52.0, y: 31.6, w: 13.6, h: 14.5 },
      lesion: {
        sizeMm: 22,
        count: 1,
        margins: 'Well defined',
        marginsAr: 'حدودها واضحة',
        description: 'The same lesion, same size. No new lesions.',
        descriptionAr: 'نفس الإصابة بنفس الحجم. مفيش إصابات جديدة.',
      },
    },
    rows: [
      {
        what: 'Largest finding size',
        whatAr: 'أكبر حجم للإصابة',
        prior: '22 mm',
        current: '22 mm',
        delta: '0 mm (0%)',
        deltaAr: '0 مم (0%)',
      },
      {
        what: 'Number of findings',
        whatAr: 'عدد النتائج',
        prior: '1',
        current: '1',
        delta: '0',
        deltaAr: '0',
      },
      {
        what: 'Margins',
        whatAr: 'الحدود',
        prior: 'Well defined',
        priorAr: 'واضحة',
        current: 'Well defined',
        currentAr: 'واضحة',
        delta: 'Unchanged',
        deltaAr: 'ما اتغيرتش',
      },
    ],
    change: 'stable',
    changeNote:
      'Nothing measurable changed between the two studies, so the demo data set labels this follow-up as stable.',
    changeNoteAr:
      'مفيش أي تغيير قابل للقياس بين الفحصين، فملف البيانات التجريبية بيسجل المتابعة دي كمستقرة (stable).',
  },
];

export const SAMPLE_STUDY_NOTES = {
  image: IMAGE_NOTE,
  imageAr: IMAGE_NOTE_AR,
  lesion: SAMPLE_LESION_NOTE,
  lesionAr: SAMPLE_LESION_NOTE_AR,
};

export const getFollowUpCases = () => FOLLOW_UP_CASES;

export const getFollowUpCase = patientId =>
  FOLLOW_UP_CASES.find(item => String(item.patientId) === String(patientId)) || null;

export const hasFollowUp = patientId => Boolean(getFollowUpCase(patientId));

/** Whole days between the two study dates, for the "interval" line. */
export const daysBetween = (from, to) =>
  Math.round((new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / 86400000);
