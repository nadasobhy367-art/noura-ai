import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ShieldCheck, LayoutDashboard, Layers } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import NouraLogo from '../components/NouraLogo';
import DemoNotice from '../components/DemoNotice';

/**
 * About the project.
 *
 * Every fact on this page comes from the graduation project book (NOURA,
 * Al-Azhar University, 2026). Where the book is silent, the page says so
 * instead of filling the gap in.
 */

const MODELS = [
  {
    key: 'brain',
    en: {
      name: 'Brain',
      modality: 'MRI',
      classes: 'Glioma, Meningioma, Pituitary tumour, Normal',
      images: '3,063',
      dataset: 'Brain tumour MRI, via Roboflow',
    },
    ar: {
      name: 'المخ',
      modality: 'رنين مغناطيسي',
      classes: 'جليوما، ميننجيوما، ورم الغدة النخامية، طبيعي',
      images: '3,063',
      dataset: 'صور رنين لأورام المخ، من Roboflow',
    },
    precision: '0.88353',
    recall: '0.84795',
    map50: '0.86285',
    map5095: '0.64844',
    split: { train: '2,810', valid: '203', test: '50' },
  },
  {
    key: 'lung',
    en: {
      name: 'Lung',
      modality: 'CT',
      classes: 'Adenocarcinoma, Squamous cell carcinoma, Large cell carcinoma, Benign, Normal',
      images: '1,902',
      dataset: 'Chest CT scan, via Roboflow',
    },
    ar: {
      name: 'الرئة',
      modality: 'أشعة مقطعية',
      classes: 'سرطان غدي، سرطان حرشفي الخلايا، سرطان الخلايا الكبيرة، حميد، طبيعي',
      images: '1,902',
      dataset: 'أشعة مقطعية للصدر، من Roboflow',
    },
    precision: '0.80821',
    recall: '0.78511',
    map50: '0.86221',
    map5095: '0.55835',
    split: { train: '1,000', valid: '613', test: '289' },
  },
  {
    key: 'breast',
    en: {
      name: 'Breast',
      modality: 'Ultrasound (BUSI)',
      classes: 'Benign, Malignant',
      images: '4,846',
      dataset: 'BUSI breast ultrasound, via Roboflow and Kaggle',
    },
    ar: {
      name: 'الثدي',
      modality: 'موجات فوق صوتية (BUSI)',
      classes: 'حميد، خبيث',
      images: '4,846',
      dataset: 'BUSI موجات فوق صوتية للثدي، من Roboflow وكاجل',
    },
    precision: '0.84091',
    recall: '0.77759',
    map50: '0.77246',
    map5095: '0.51111',
    split: { train: '4,522', valid: '130', test: '194' },
  },
  {
    key: 'skin',
    en: {
      name: 'Skin',
      modality: 'Dermoscopy (HAM10000-derived)',
      classes: 'Melanoma, Melanocytic nevus, Basal cell carcinoma, Actinic keratosis, Benign keratosis, Dermatofibroma, Squamous cell carcinoma, Vascular lesion',
      images: '1,600',
      dataset: 'HAM10000-derived dermoscopy, via Roboflow',
    },
    ar: {
      name: 'الجلد',
      modality: 'تصوير جلدي مجهري (مشتق من HAM10000)',
      classes: 'ميلانوما، وحمة ميلانينية، سرطان الخلايا القاعدية، تقرّن أكتيني، تقرّن حميد، ليفومة جلدية، سرطان حرشفي الخلايا، آفة وعائية',
      images: '1,600',
      dataset: 'تصوير جلدي مجهري مشتق من HAM10000، من Roboflow',
    },
    precision: '0.75112',
    recall: '0.65767',
    map50: '0.67801',
    map5095: '0.41695',
    split: { train: '1,119', valid: '321', test: '160' },
  },
];

const ROLES = [
  {
    key: 'admin',
    en: { role: 'Admin', scope: 'User management, system-wide analytics, security logs, team management, system settings' },
    ar: { role: 'مدير النظام', scope: 'إدارة المستخدمين، تحليلات على مستوى النظام، سجلات الأمان، إدارة الفريق، إعدادات النظام' },
  },
  {
    key: 'doctor',
    en: { role: 'Doctor', scope: 'Patient list, scan results, AI analysis reports, internal messaging' },
    ar: { role: 'طبيب', scope: 'قائمة المرضى، نتائج الأشعة، تقارير تحليل الذكاء الاصطناعي، المراسلات الداخلية' },
  },
  {
    key: 'nurse',
    en: { role: 'Nurse', scope: 'Patient notifications, scan upload management, patient support' },
    ar: { role: 'تمريض', scope: 'تنبيهات المرضى، إدارة رفع الأشعة، دعم المرضى' },
  },
  {
    key: 'patient',
    en: { role: 'Patient', scope: 'Personal health dashboard, image upload, appointments, messaging' },
    ar: { role: 'مريض', scope: 'لوحة الصحة الشخصية، رفع الصور، المواعيد، المراسلات' },
  },
];

const CONTENT = {
  en: {
    back: 'Back to sign in',
    eyebrow: 'B.Sc. graduation project',
    title: 'About the project',
    subtitle: 'NOURA — Neural Oncology Understanding & Recognition using Artificial Intelligence',
    institution:
      'Al-Azhar University, Faculty of Engineering (Girls), Electronics & Communication Engineering Department, 2026',
    tracks: 'Project tracks: Artificial Intelligence · Cybersecurity · Web Development',
    team: 'Built by a team of five students, supervised by Dr. Ali A. Al-Hamid.',

    whatTitle: 'What the project is',
    whatBody:
      'The system reads a medical image and marks the regions it believes contain a tumour, for four cancer types: brain (MRI), lung (CT), breast (ultrasound) and skin (dermoscopy). Detection uses YOLO object detectors. Each marked region comes back with a bounding box, a class label (benign, malignant, or the specific tumour type) and a confidence score. The book also describes a merged model trained on all four cancer types at once, alongside the four specialised models.',
    whatNote:
      'The system is built to assist a clinician reading a scan, not to replace the reading. It is not a medical device.',

    modelsTitle: 'The four models and the results the book reports',
    model: 'Model',
    modality: 'Imaging',
    classes: 'Classes',
    images: 'Images',
    map50: 'mAP@0.5',
    map5095: 'mAP@0.5:0.95',
    precision: 'Precision',
    recall: 'Recall',
    modelsNote:
      'These are the figures in Table 2.7 of the project book: training and test results on public research datasets. The book does not say which split each figure was measured on, and none of them has been re-measured for this site. They are not clinical validation: no clinician has reviewed these outputs, and there is no comparison against radiologist reads.',
    datasetTitle: 'The datasets behind those numbers',
    dataset: 'Dataset',
    train: 'Train',
    valid: 'Validation',
    test: 'Test',
    datasetNote:
      'Four public research datasets, annotated in YOLO format and split into train, validation and test. The test sets are small: 50 images for brain, 160 for skin, 194 for breast and 289 for lung. Read the results with that in mind. Training stopped early at about epoch 320 of a 400-epoch limit.',

    archTitle: 'How the pieces fit together',
    arch: [
      {
        title: 'Inference server',
        body: 'A Flask server on the project\'s local network loads the YOLO models at startup and serves one endpoint per cancer type, plus /predict/combined for the merged model. It returns boxes, labels and scores as JSON and deletes the uploaded image after inference.',
      },
      {
        title: 'Web platform',
        body: 'A React front end talking to a local Node/Express API server, a FastAPI + YOLO detection service, and a Flask chatbot service that answers through OpenRouter.',
      },
      {
        title: 'Connection',
        body: 'Client and servers run on the same local network over HTTP. The book lists cloud hosting, full WebSocket updates and on-image annotation tools as future work.',
      },
    ],

    frontendTitle: 'What was built in the front end',
    frontendBody:
      'This front end uses React 18.2.0, React Router 6.30.1, Tailwind CSS 3 and Recharts, with drag-and-drop upload and PDF export. The interface is bilingual in English (LTR) and Arabic (RTL), with light and dark themes.',
    encryptionNote:
      'The app uses client-side encryption on the user\'s device for data it saves in the browser.',
    stack: ['React 18.2.0', 'Tailwind CSS 3', 'React Router 6.30.1', 'Recharts', 'React Dropzone', 'Lucide', 'CryptoJS', 'jsPDF + html2canvas', 'Axios'],
    rolesTitle: 'Four roles, four interfaces',
    role: 'Role',
    roleScope: 'What that role can reach',
    pagesTitle: 'Pages in the application',
    pages:
      'Sign-in with role selection · patient welcome · medical image upload · AI analysis results · secure messages · medical chatbot · analytics · user management · team management · audit logs · settings and security · help centre.',
    i18nNote:
      'Arabic is a full translation of the interface, not a label swap: layout mirrors to RTL, and both languages run through every screen.',

    securityTitle: 'Security work',
    securityBody:
      'Chapter 6 of the book documents the security layer built around the front end:',
    security: [
      'JWT sign-in, with the role carried in the token and enforced by protected routes',
      'Role-based access control on every page, per role',
      'Two-factor authentication for sign-in from a new device',
      'Five-minute idle timeout with automatic sign-out',
      'Input validation on every form, and DOMPurify sanitisation of user text',
      'XSS prevention through React escaping, with dangerouslySetInnerHTML not used anywhere',
      'CSRF resistance by design: the token travels in the Authorization header, not a cookie',
      'Audit logging of sign-ins, uploads and security events, with IP address and severity',
      'Security headers, and error messages that never expose internals',
    ],

    roleTitle: 'Nada\'s role in the project',
    roleBody:
      'Nada Sobhy built the entire front end: the React application, the four role-based interfaces and the pages described above. She did the front-end security work documented in Chapter 6, and wrote the platform\'s user manual, which is Chapter 7 of the book. She also worked on the integration between the front end and the AI services and the local backend (Section 5.9), and contributed to the back end.',
    roleNote:
      'The book does not attribute chapters to individual team members, so this description follows the chapters themselves and Nada\'s own account of what she wrote.',

    gapsTitle: 'What the book does not cover',
    gapsIntro:
      'A reader will look for these, and the book does not answer them. They are listed here rather than filled in:',
    gaps: [
      'No clinician review and no clinical validation. The models were trained and tested on public research datasets, and no doctor has signed off on the outputs.',
      'The "external testing" in the book is a single image from outside the datasets, not a clinical trial or a held-out hospital set.',
      'The back end runs on a local development server. Cloud hosting, full real-time updates and on-image annotation tools are listed as future work.',
      'The book does not say which team member wrote which chapter, and it contains no ethics approval or data-consent statement for the datasets.',
      'There is no comparison against radiologist performance, and no false-negative analysis on the results that matter clinically.',
    ],

    buildTitle: 'This published build',
    buildBody:
      'This site is the interface only. It runs on sample records, the detection models are not running here, and the numbers you see on the screens are sample values placed there to show the design. The research results are the ones in the table above and in the book. Nothing on this site is a diagnosis or medical advice.',
    buildCta: 'Go to sign-in',

    footerLine:
      'Sample data set from a research prototype. Not a clinical result, not a diagnosis, and not a medical device.',
    footerRights: '© 2026 Noura AI graduation project, Al-Azhar University.',
  },

  ar: {
    back: 'رجوع لتسجيل الدخول',
    eyebrow: 'مشروع تخرج — بكالوريوس الهندسة',
    title: 'عن المشروع',
    subtitle: 'NOURA — فهم وتعرّف على الأورام العصبية باستخدام الذكاء الاصطناعي',
    institution: 'جامعة الأزهر، كلية الهندسة (بنات)، قسم الإلكترونيات والاتصالات الكهربية، 2026',
    tracks: 'مسارات المشروع: الذكاء الاصطناعي · الأمن السيبراني · تطوير الويب',
    team: 'عمل عليه فريق من خمسة طلبة، بإشراف د. علي أ. الحامد.',

    whatTitle: 'إيه المشروع؟',
    whatBody:
      'النظام بيقرأ صورة طبية ويحدد المناطق اللي بيعتقد إن فيها ورم، لأربع أنواع من السرطان: المخ (رنين مغناطيسي)، الرئة (أشعة مقطعية)، الثدي (موجات فوق صوتية)، والجلد (تصوير جلدي مجهري). الكشف بيتم بموديلات YOLO للكشف عن الأجسام، وكل منطقة بترجع بإطار واسم الفئة (حميد، خبيث، أو نوع الورم بالتحديد) ودرجة ثقة. الكتاب بيوصف كمان موديل مجمّع مدرَّب على الأربع أنواع مع بعض، جنب الأربع موديلات المتخصصة.',
    whatNote:
      'النظام معمول إنه يساعد الطبيب وهو بيقرأ الأشعة، مش إنه ياخد مكانه. وهو مش جهاز طبي.',

    modelsTitle: 'الموديلات الأربعة والنتائج اللي ذكرها الكتاب',
    model: 'الموديل',
    modality: 'نوع التصوير',
    classes: 'الفئات',
    images: 'عدد الصور',
    map50: 'mAP@0.5',
    map5095: 'mAP@0.5:0.95',
    precision: 'الدقة',
    recall: 'الاستدعاء',
    modelsNote:
      'الأرقام دي من الجدول 2.7 في كتاب المشروع: نتائج تدريب واختبار على مجموعات بيانات بحثية متاحة. الكتاب مش بيقول كل رقم اتقاس على أنهي تقسيمة، ومفيش رقم منهم اتعاد قياسه للنسخة دي. وهي مش تحقق إكلينيكي: مفيش طبيب راجع المخرجات دي، ومفيش مقارنة بقراءات راديولوجيين.',
    datasetTitle: 'مجموعات البيانات اللي ورا الأرقام دي',
    dataset: 'مجموعة البيانات',
    train: 'تدريب',
    valid: 'تحقق',
    test: 'اختبار',
    datasetNote:
      'أربع مجموعات بيانات بحثية متاحة، معلَّمة بصيغة YOLO ومقسّمة لتدريب وتحقق واختبار. مجموعات الاختبار صغيرة: 50 صورة للمخ، 160 للجلد، 194 للثدي، و289 للرئة. خد ده في الحسبان وأنت بتقرا الأرقام. والتدريب وقف مبكرًا عند حوالي الحقبة 320 من حد 400 حقبة.',

    archTitle: 'إزاي الأجزاء بتشتغل مع بعض',
    arch: [
      {
        title: 'سيرفر الاستدلال',
        body: 'سيرفر Flask على شبكة المشروع المحلية بيحمّل موديلات YOLO عند التشغيل، وبيخدم endpoint لكل نوع سرطان، بالإضافة إلى /predict/combined للموديل المجمّع. بيرجّع الإطارات والفئات والدرجات بصيغة JSON، وبيمسح الصورة المرفوعة بعد التحليل.',
      },
      {
        title: 'منصة الويب',
        body: 'واجهة React بتتكلم مع سيرفر Node/Express محلي للـ API، وخدمة كشف FastAPI + YOLO، وخدمة شات بوت Flask بترد عن طريق OpenRouter.',
      },
      {
        title: 'الاتصال',
        body: 'العميل والسيرفرات على نفس الشبكة المحلية عبر HTTP. والكتاب بيذكر الاستضافة السحابية والتحديثات اللحظية الكاملة وأدوات التعليق على الصورة كأعمال مستقبلية.',
      },
    ],

    frontendTitle: 'اللي اتبنى في الواجهة الأمامية',
    frontendBody:
      'الواجهة الأمامية بتستخدم React 18.2.0 وReact Router 6.30.1 وTailwind CSS 3 وRecharts، مع رفع بالسحب والإفلات وتصدير PDF. الواجهة بالإنجليزي والعربي، بتخطيط LTR وRTL، وبوضع فاتح وغامق.',
    encryptionNote:
      'التطبيق بيستخدم تشفير على جهة العميل على جهاز المستخدم للبيانات اللي بيخزنها في المتصفح.',
    stack: ['React 18.2.0', 'Tailwind CSS 3', 'React Router 6.30.1', 'Recharts', 'React Dropzone', 'Lucide', 'CryptoJS', 'jsPDF + html2canvas', 'Axios'],
    rolesTitle: 'أربع صلاحيات، أربع واجهات',
    role: 'الصلاحية',
    roleScope: 'اللي بتوصله الصلاحية دي',
    pagesTitle: 'صفحات التطبيق',
    pages:
      'تسجيل الدخول باختيار الصلاحية · ترحيب المريض · رفع الصورة الطبية · نتائج تحليل الذكاء الاصطناعي · المراسلات الآمنة · الشات بوت الطبي · التحليلات · إدارة المستخدمين · إدارة الفريق · سجلات التدقيق · الإعدادات والأمان · مركز المساعدة.',
    i18nNote:
      'العربي ترجمة كاملة للواجهة، مش تبديل كلمات: التصميم بيتقلب لاتجاه RTL، واللغتين شغالين على كل الشاشات.',

    securityTitle: 'شغل الأمان',
    securityBody: 'الفصل السادس من الكتاب بيوثّق طبقة الأمان المبنية حول الواجهة الأمامية:',
    security: [
      'تسجيل دخول بـ JWT، والصلاحية جوّه التوكن وبتتنفذ عن طريق مسارات محمية',
      'تحكم في الوصول حسب الصلاحية على كل صفحة',
      'تحقق بخطوتين عند الدخول من جهاز جديد',
      'خروج تلقائي بعد خمس دقايق من عدم النشاط',
      'تحقق من صحة كل المدخلات، وتنقية نص المستخدم بـ DOMPurify',
      'منع XSS عن طريق تهريب React، وdangerouslySetInnerHTML مش مستخدم في أي مكان',
      'مقاومة CSRF بالتصميم: التوكن بيمشي في هيدر Authorization، مش في كوكي',
      'تسجيل تدقيق لتسجيلات الدخول والرفع وأحداث الأمان، مع عنوان IP ودرجة الخطورة',
      'هيدرات أمان، ورسائل أخطاء مش بتكشف تفاصيل داخلية',
    ],

    roleTitle: 'دور ندى في المشروع',
    roleBody:
      'ندى صبحي بنت الواجهة الأمامية بالكامل: تطبيق React، والواجهات الأربع حسب الصلاحية، والصفحات الموصوفة فوق. وعملت شغل الأمان على مستوى الواجهة اللي في الفصل السادس، وكتبت دليل المستخدم اللي هو الفصل السابع من الكتاب. وشاركت كمان في ربط الواجهة بخدمات الذكاء الاصطناعي والسيرفر المحلي (القسم 5.9)، وساهمت في الجزء الخلفي (Back End).',
    roleNote:
      'الكتاب مش بينسب الفصول لأعضاء الفريق، فالوصف ده مبني على الفصول نفسها وعلى كلام ندى عن اللي كتبته.',

    gapsTitle: 'اللي الكتاب مش بيغطيه',
    gapsIntro: 'القارئ هيدوّر على الحاجات دي، والكتاب مش بيجاوب عليها. مذكورة هنا بدل ما تتكمّل من عندنا:',
    gaps: [
      'مفيش مراجعة من أطباء ولا تحقق إكلينيكي. الموديلات اتدربت واتجربت على مجموعات بيانات بحثية متاحة، ومفيش طبيب اعتمد النتائج.',
      '"الاختبار الخارجي" في الكتاب صورة واحدة من برّه مجموعات البيانات، مش تجربة إكلينيكية ولا مجموعة من مستشفى.',
      'الجزء الخلفي شغال على سيرفر تطوير محلي. الاستضافة السحابية والتحديثات اللحظية الكاملة وأدوات التعليق على الصورة مذكورة كعمل مستقبلي.',
      'الكتاب مش بيقول مين من الفريق كتب أنهي فصل، ومفيش فيه موافقة أخلاقيات أو بيان موافقة على استخدام البيانات.',
      'مفيش مقارنة بأداء أطباء الأشعة، ولا تحليل لحالات سلبية كاذبة في النتائج اللي بتفرق إكلينيكيًا.',
    ],

    buildTitle: 'النسخة المنشورة دي',
    buildBody:
      'الموقع ده واجهة التطبيق بس. بيشتغل على سجلات تجريبية، وموديلات الكشف مش شغالة هنا، والأرقام اللي بتظهر على الشاشات قيم تجريبية للعرض. أما نتائج البحث فهي اللي في الجدول فوق وفي الكتاب. مفيش على الموقع ده تشخيص ولا نصيحة طبية.',
    buildCta: 'اذهب لتسجيل الدخول',

    footerLine: 'بيانات تجريبية من نموذج بحثي. مش نتيجة إكلينيكية، ولا تشخيص، ولا جهاز طبي.',
    footerRights: '© 2026 مشروع تخرج نورا AI، جامعة الأزهر.',
  },
};

const AboutPage = () => {
  const navigate = useNavigate();
  const { isArabic } = useLanguage();
  const c = isArabic ? CONTENT.ar : CONTENT.en;
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-800 dark:from-gray-900 dark:to-gray-800 dark:text-gray-200"
    >
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-blue-100 bg-white shadow-sm dark:border-blue-900 dark:bg-gray-900">
              <NouraLogo size={32} boxed={false} />
            </div>
            <div>
              <p className="text-lg font-bold leading-tight text-gray-900 dark:text-white">Noura AI</p>
              <p className="text-xs text-gray-500 dark:text-gray-300">{c.eyebrow}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-gray-600 dark:text-gray-200 dark:hover:text-blue-400"
          >
            <BackArrow size={16} />
            <span className="hidden sm:inline">{c.back}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 md:py-12">
        <DemoNotice className="mb-8" />

        {/* Hero */}
        <section className="mb-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            {c.eyebrow}
          </p>
          <h1 className="text-3xl font-black leading-tight text-gray-900 dark:text-white md:text-4xl">
            {c.title}
          </h1>
          <p className="mt-3 text-lg font-semibold text-gray-700 dark:text-gray-200">{c.subtitle}</p>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{c.institution}</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{c.tracks}</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{c.team}</p>
        </section>

        {/* What it is */}
        <section className="mb-10 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-6">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <BookOpen size={20} className="text-blue-600 dark:text-blue-400" />
            {c.whatTitle}
          </h2>
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 md:text-base">{c.whatBody}</p>
          <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm leading-relaxed text-gray-600 dark:bg-gray-900 dark:text-gray-400">
            {c.whatNote}
          </p>
        </section>

        {/* Models */}
        <section className="mb-10">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <Layers size={20} className="text-blue-600 dark:text-blue-400" />
            {c.modelsTitle}
          </h2>
          {/* Phones: one card per model, so the mAP numbers are not off-screen */}
          <div className="space-y-3 md:hidden">
            {MODELS.map(m => {
              const label = isArabic ? m.ar : m.en;
              return (
                <div
                  key={m.key}
                  className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-base font-bold text-gray-900 dark:text-white">{label.name}</p>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{label.modality}</span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.images}</dt>
                      <dd className="font-mono text-gray-800 dark:text-gray-200">{label.images}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.map50}</dt>
                      <dd className="font-mono font-semibold text-gray-900 dark:text-white">{m.map50}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.precision}</dt>
                      <dd className="font-mono text-gray-800 dark:text-gray-200">{m.precision}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.recall}</dt>
                      <dd className="font-mono text-gray-800 dark:text-gray-200">{m.recall}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                    {c.classes}: {label.classes}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 md:block">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-start text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                  <th className="px-3 py-3 text-start font-semibold">{c.model}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.modality}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.images}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.map50}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.map5095}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.precision}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.recall}</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map(m => {
                  const label = isArabic ? m.ar : m.en;
                  return (
                    <tr key={m.key} className="border-t border-gray-100 dark:border-gray-700">
                      <td className="px-3 py-3 font-semibold text-gray-900 dark:text-white">{label.name}</td>
                      <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{label.modality}</td>
                      <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{label.images}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.map50}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.map5095}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.precision}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.recall}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{c.modelsNote}</p>

          <h3 className="mt-6 mb-2 text-base font-bold text-gray-900 dark:text-white">{c.datasetTitle}</h3>
          {/* Phones: one card per dataset, so the split sizes are not off-screen */}
          <div className="space-y-3 md:hidden">
            {MODELS.map(m => {
              const label = isArabic ? m.ar : m.en;
              return (
                <div
                  key={m.key}
                  className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-base font-bold text-gray-900 dark:text-white">{label.name}</p>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{label.dataset}</span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.train}</dt>
                      <dd className="font-mono text-gray-800 dark:text-gray-200">{m.split.train}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.valid}</dt>
                      <dd className="font-mono text-gray-800 dark:text-gray-200">{m.split.valid}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.test}</dt>
                      <dd className="font-mono font-semibold text-gray-900 dark:text-white">{m.split.test}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.images}</dt>
                      <dd className="font-mono text-gray-800 dark:text-gray-200">{label.images}</dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 md:block">
            <table className="w-full min-w-[620px] border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                  <th className="px-3 py-3 text-start font-semibold">{c.model}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.dataset}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.train}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.valid}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.test}</th>
                  <th className="px-3 py-3 text-start font-semibold">{c.images}</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map(m => {
                  const label = isArabic ? m.ar : m.en;
                  return (
                    <tr key={m.key} className="border-t border-gray-100 dark:border-gray-700">
                      <td className="px-3 py-3 font-semibold text-gray-900 dark:text-white">{label.name}</td>
                      <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{label.dataset}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.split.train}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.split.valid}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{m.split.test}</td>
                      <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">{label.images}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{c.datasetNote}</p>
        </section>

        {/* Architecture */}
        <section className="mb-10">
          <h2 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">{c.archTitle}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {c.arch.map(item => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h3 className="mb-2 text-base font-bold text-gray-900 dark:text-white">{item.title}</h3>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Front end */}
        <section className="mb-10 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-6">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <LayoutDashboard size={20} className="text-blue-600 dark:text-blue-400" />
            {c.frontendTitle}
          </h2>
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">{c.frontendBody}</p>
          <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm leading-relaxed text-gray-600 dark:bg-gray-900 dark:text-gray-400">
            {c.encryptionNote}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.stack.map(s => (
              <span
                key={s}
                className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200"
              >
                {s}
              </span>
            ))}
          </div>

          <h3 className="mt-6 mb-2 text-base font-bold text-gray-900 dark:text-white">{c.rolesTitle}</h3>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                  <th className="px-3 py-2 text-start font-semibold">{c.role}</th>
                  <th className="px-3 py-2 text-start font-semibold">{c.roleScope}</th>
                </tr>
              </thead>
              <tbody>
                {ROLES.map(r => {
                  const label = isArabic ? r.ar : r.en;
                  return (
                    <tr key={r.key} className="border-t border-gray-100 dark:border-gray-700">
                      <td className="px-3 py-2 font-semibold text-gray-900 dark:text-white">{label.role}</td>
                      <td className="px-3 py-2 text-gray-600 dark:text-gray-300">{label.scope}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h3 className="mt-6 mb-2 text-base font-bold text-gray-900 dark:text-white">{c.pagesTitle}</h3>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{c.pages}</p>
          <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{c.i18nNote}</p>
        </section>

        {/* Security */}
        <section className="mb-10 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30 md:p-6">
          <h2 className="mb-2 flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <ShieldCheck size={20} className="text-emerald-600 dark:text-emerald-400" />
            {c.securityTitle}
          </h2>
          <p className="mb-3 text-sm text-gray-700 dark:text-gray-300">{c.securityBody}</p>
          <ul className="grid gap-2 md:grid-cols-2">
            {c.security.map(item => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Her role */}
        <section className="mb-10 rounded-2xl border-2 border-blue-200 bg-white p-5 shadow-sm dark:border-blue-900 dark:bg-gray-800 md:p-6">
          <h2 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">{c.roleTitle}</h2>
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 md:text-base">{c.roleBody}</p>
          <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{c.roleNote}</p>
        </section>

        {/* Gaps */}
        <section className="mb-10 rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm dark:border-amber-900 dark:bg-amber-950/30 md:p-6">
          <h2 className="mb-2 text-xl font-bold text-amber-950 dark:text-amber-100">{c.gapsTitle}</h2>
          <p className="mb-3 text-sm text-amber-900 dark:text-amber-200">{c.gapsIntro}</p>
          <ul className="space-y-2">
            {c.gaps.map(item => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* This build */}
        <section className="mb-10 rounded-2xl bg-gray-900 p-5 text-gray-100 shadow-sm md:p-6 dark:bg-black">
          <h2 className="mb-2 text-xl font-bold text-white">{c.buildTitle}</h2>
          <p className="text-sm leading-relaxed text-gray-300">{c.buildBody}</p>
          <button
            onClick={() => navigate('/login')}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            {c.buildCta}
            <ForwardArrow size={16} />
          </button>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-gray-50 py-8 dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{c.footerLine}</p>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{c.footerRights}</p>
        </div>
      </footer>
    </div>
  );
};

export default AboutPage;
