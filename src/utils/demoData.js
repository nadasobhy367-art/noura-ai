/**
 * Demo mode.
 *
 * The public demo of Noura AI has no backend: https://nadasobhy234-noura-ai.hf.space/api
 * answers nothing, so the login screen could never get past "Failed to fetch".
 *
 * This file holds the smallest possible local stand-in for that backend:
 * a demo session (login / session restore) plus sample records for the screens
 * that read data. Everything here is switched on only when the visitor presses
 * "Enter demo" on the login screen (see `isDemoMode`), so the real API paths in
 * `utils/api.js` stay exactly as they are and work again the moment a real
 * backend is reachable and the visitor logs in normally.
 *
 * Everything in here is SAMPLE data. It is not a medical result and it is not
 * a real patient record.
 */

const DEMO_FLAG_KEY = 'noura_demo_mode';
const DEMO_TOKEN = 'demo-session-no-backend';
const DEMO_SESSION_ID = 'DEMO-SESSION-0001';
const TOKEN_KEY = 'auth_token';
const DEMO_STATE_KEY = 'noura_demo_state';

// Anything the visitor changes in the demo (an access request they send, a
// review they confirm) is kept for the browser session, so it survives moving
// between screens and switching role.
const readDemoState = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DEMO_STATE_KEY) || '{}') || {};
  } catch {
    return {};
  }
};

const writeDemoState = state => {
  try {
    sessionStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable - the demo still works for this page view
  }
};

// ==================== FLAG / SESSION ====================

export const isDemoMode = () => {
  try {
    return sessionStorage.getItem(DEMO_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
};

export const clearDemoSession = () => {
  try {
    sessionStorage.removeItem(DEMO_FLAG_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable - nothing to clear
  }
};

const readSessionUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem('secure_user') || 'null');
  } catch {
    return null;
  }
};

export const DEMO_ROLE_ROUTES = {
  doctor: '/doctor-dashboard',
  nurse: '/nurse-dashboard',
  patient: '/patient-dashboard',
  admin: '/admin-dashboard',
};

// ==================== SAMPLE USERS ====================

const DEMO_DOCTORS = [
  {
    id: 'DR-2026-001',
    userId: 'DR-2026-001',
    name: 'Dr. Salma Adel',
    email: 'salma.adel@sample.demo',
    role: 'doctor',
    status: 'active',
    specialty: 'breast',
    specialtyName: 'Breast Imaging',
    specialtyIcon: '🩺',
    department: 'Breast Imaging Unit',
    createdAt: '2026-01-12',
    lastLogin: '2026-12-19T08:40:00.000Z',
  },
  {
    id: 'DR-2026-002',
    userId: 'DR-2026-002',
    name: 'Dr. Karim Fahmy',
    email: 'karim.fahmy@sample.demo',
    role: 'doctor',
    status: 'active',
    specialty: 'general',
    specialtyName: 'General Oncology',
    specialtyIcon: '👨‍⚕️',
    department: 'General Oncology',
    createdAt: '2026-02-03',
    lastLogin: '2026-12-18T13:05:00.000Z',
  },
];

const DEMO_NURSES = [
  {
    id: 'NU-2026-001',
    userId: 'NU-2026-001',
    name: 'Hana Youssef',
    email: 'hana.youssef@sample.demo',
    role: 'nurse',
    status: 'active',
    assignedDoctorId: 'DR-2026-001',
    department: 'Breast Imaging Unit',
    createdAt: '2026-01-25',
    lastLogin: '2026-12-19T07:55:00.000Z',
  },
  {
    id: 'NU-2026-002',
    userId: 'NU-2026-002',
    name: 'Nour Ibrahim',
    email: 'nour.ibrahim@sample.demo',
    role: 'nurse',
    status: 'inactive',
    assignedDoctorId: 'DR-2026-002',
    department: 'General Oncology',
    createdAt: '2026-03-08',
    lastLogin: '2026-11-30T10:20:00.000Z',
  },
];

const DEMO_PATIENTS = [
  {
    id: 'PT-2026-001',
    userId: 'PT-2026-001',
    patientId: 'PT-2026-001',
    name: 'Mariam Adel',
    email: 'mariam.adel@sample.demo',
    phone: '+20 100 000 0001',
    role: 'patient',
    status: 'active',
    age: 34,
    assignedDoctorId: 'DR-2026-001',
    assignedDoctorName: 'Dr. Salma Adel',
    assignedDoctorIcon: '🩺',
    lastVisit: '2026-11-18',
    nextAppointment: '2027-01-14',
    createdAt: '2026-01-20',
    medicalInfo: { familyHistory: 'No', ageGroup: '30-40', bmi: 23.6 },
  },
  {
    id: 'PT-2026-002',
    userId: 'PT-2026-002',
    patientId: 'PT-2026-002',
    name: 'Yasmin Tarek',
    email: 'yasmin.tarek@sample.demo',
    phone: '+20 100 000 0002',
    role: 'patient',
    status: 'active',
    age: 47,
    assignedDoctorId: 'DR-2026-001',
    assignedDoctorName: 'Dr. Salma Adel',
    assignedDoctorIcon: '🩺',
    lastVisit: '2026-12-02',
    nextAppointment: '2026-12-28',
    createdAt: '2026-02-11',
    medicalInfo: { familyHistory: 'Yes', ageGroup: '40-50', bmi: 27.1 },
  },
  {
    id: 'PT-2026-003',
    userId: 'PT-2026-003',
    patientId: 'PT-2026-003',
    name: 'Salma Hesham',
    email: 'salma.hesham@sample.demo',
    phone: '+20 100 000 0003',
    role: 'patient',
    status: 'pending',
    age: 29,
    assignedDoctorId: 'DR-2026-002',
    assignedDoctorName: 'Dr. Karim Fahmy',
    assignedDoctorIcon: '👨‍⚕️',
    lastVisit: '2026-12-10',
    nextAppointment: '2027-02-05',
    createdAt: '2026-04-02',
    medicalInfo: { familyHistory: 'No', ageGroup: '20-30', bmi: 21.9 },
  },
  {
    id: 'PT-2026-004',
    userId: 'PT-2026-004',
    patientId: 'PT-2026-004',
    name: 'Dina Mahmoud',
    email: 'dina.mahmoud@sample.demo',
    phone: '+20 100 000 0004',
    role: 'patient',
    status: 'active',
    age: 52,
    assignedDoctorId: 'DR-2026-002',
    assignedDoctorName: 'Dr. Karim Fahmy',
    assignedDoctorIcon: '👨‍⚕️',
    lastVisit: '2026-10-07',
    nextAppointment: '2027-01-20',
    createdAt: '2026-05-19',
    medicalInfo: { familyHistory: 'Yes', ageGroup: '50-60', bmi: 26.4 },
  },
];

const DEMO_ADMINS = [
  {
    id: 'AD-2026-001',
    userId: 'AD-2026-001',
    name: 'Omar Tarek',
    email: 'omar.tarek@sample.demo',
    role: 'admin',
    status: 'active',
    department: 'System Administration',
    createdAt: '2026-01-05',
    lastLogin: '2026-12-19T06:30:00.000Z',
  },
];

const SAMPLE_NOTE = 'Sample record for the demo. Not a real clinical result.';

const DEMO_SCANS = [
  {
    id: 101,
    patientId: 'PT-2026-001',
    date: '2026-11-18',
    scanType: 'Sample Mammogram',
    result: 'Normal',
    confidence: 88,
    doctorReview: 'Reviewed by Dr. Salma Adel',
    notes: SAMPLE_NOTE,
    status: 'completed',
    sample: true,
  },
  {
    id: 102,
    patientId: 'PT-2026-001',
    date: '2026-06-03',
    scanType: 'Sample CT Chest',
    result: 'Follow-up',
    confidence: 71,
    doctorReview: 'Reviewed by Dr. Salma Adel',
    notes: SAMPLE_NOTE,
    status: 'completed',
    sample: true,
  },
  {
    id: 103,
    patientId: 'PT-2026-001',
    date: '2026-02-11',
    scanType: 'Sample Mammogram',
    result: 'Normal',
    confidence: 63,
    doctorReview: 'Reviewed by Dr. Salma Adel',
    notes: SAMPLE_NOTE,
    status: 'completed',
    sample: true,
  },
  {
    id: 104,
    patientId: 'PT-2026-002',
    date: '2026-12-02',
    scanType: 'Sample Mammogram',
    result: 'Follow-up',
    confidence: 68,
    doctorReview: null,
    notes: SAMPLE_NOTE,
    status: 'completed',
    sample: true,
  },
  {
    id: 105,
    patientId: 'PT-2026-003',
    date: '2026-12-10',
    scanType: 'Sample Dermoscopy',
    result: 'Normal',
    confidence: 91,
    doctorReview: 'Reviewed by Dr. Karim Fahmy',
    notes: SAMPLE_NOTE,
    status: 'completed',
    sample: true,
  },
  {
    id: 106,
    patientId: 'PT-2026-004',
    date: '2026-10-07',
    scanType: 'Sample MRI',
    result: 'Normal',
    confidence: 84,
    doctorReview: 'Reviewed by Dr. Karim Fahmy',
    notes: SAMPLE_NOTE,
    status: 'completed',
    sample: true,
  },
];

const DEMO_ACCESS_REQUESTS = [
  {
    id: 'AR-2026-001',
    requestingDoctorId: 'DR-2026-002',
    requestingDoctorName: 'Dr. Karim Fahmy',
    patientId: 'PT-2026-002',
    patientName: 'Yasmin Tarek',
    primaryDoctorId: 'DR-2026-001',
    primaryDoctorName: 'Dr. Salma Adel',
    reason: 'Second opinion on the December screening (sample request).',
    status: 'pending',
    requestDate: '2026-12-15T09:20:00.000Z',
    reviewNotes: '',
    expiryDate: null,
  },
  {
    id: 'AR-2026-002',
    requestingDoctorId: 'DR-2026-001',
    requestingDoctorName: 'Dr. Salma Adel',
    patientId: 'PT-2026-004',
    patientName: 'Dina Mahmoud',
    primaryDoctorId: 'DR-2026-002',
    primaryDoctorName: 'Dr. Karim Fahmy',
    reason: 'Cover during leave (sample request).',
    status: 'approved',
    requestDate: '2026-11-02T11:00:00.000Z',
    reviewNotes: 'Approved for 14 days (sample).',
    expiryDate: '2026-12-31T00:00:00.000Z',
  },
];

const DEMO_MESSAGES = [
  {
    id: 'MSG-001',
    senderId: 'DR-2026-001',
    senderName: 'Dr. Salma Adel',
    receiverId: 'PT-2026-001',
    receiverName: 'Mariam Adel',
    content: 'Your November screening is reviewed. This is sample demo data.',
    read: false,
    createdAt: '2026-12-18T10:15:00.000Z',
  },
];

const DEMO_AUDIT_ROWS = [
  [
    'LOGIN',
    'success',
    'Successful login for DR-2026-001',
    'DR-2026-001',
    'Dr. Salma Adel',
    'doctor',
  ],
  [
    'VIEW_RESULTS',
    'success',
    'Viewed results for scan 101',
    'DR-2026-001',
    'Dr. Salma Adel',
    'doctor',
  ],
  ['UPLOAD_SCAN', 'success', 'Uploaded Mammogram scan', 'NU-2026-001', 'Hana Youssef', 'nurse'],
  ['LOGIN', 'success', 'Successful login for PT-2026-001', 'PT-2026-001', 'Mariam Adel', 'patient'],
  [
    'ACCESS_REQUEST',
    'success',
    'Access request created for PT-2026-002',
    'DR-2026-002',
    'Dr. Karim Fahmy',
    'doctor',
  ],
  [
    'ACCESS_APPROVED',
    'success',
    'Access request AR-2026-002 approved',
    'AD-2026-001',
    'Omar Tarek',
    'admin',
  ],
  [
    'LOGIN_FAILED',
    'failed',
    'Failed login attempt for PT-2026-009',
    'PT-2026-009',
    'Unknown',
    'patient',
  ],
  ['LOGOUT', 'success', 'User logged out (manual_logout)', 'PT-2026-001', 'Mariam Adel', 'patient'],
  [
    'VIEW_RESULTS',
    'success',
    'Viewed results for scan 105',
    'DR-2026-002',
    'Dr. Karim Fahmy',
    'doctor',
  ],
  ['UPLOAD_SCAN', 'success', 'Uploaded Ultrasound scan', 'NU-2026-001', 'Hana Youssef', 'nurse'],
].map((row, index) => {
  const [action, status, details, userId, userName, role] = row;
  const timestamp = new Date(
    Date.UTC(2026, 11, 19 - Math.floor(index / 3), 8 + index, 12, 0)
  ).toISOString();
  return {
    id: `demo-log-${index + 1}`,
    timestamp,
    userId,
    userName,
    role,
    action,
    status,
    details,
    ip: `10.0.0.${20 + index}`,
    device: index % 3 === 0 ? 'Mobile' : 'Desktop',
    route: '/',
    sessionId: DEMO_SESSION_ID,
    metadata: {},
    sample: true,
  };
});

// One upload event per study in the worklist, dated the day that study was
// taken, so the audit log and the study list agree on how many studies exist.
const DEMO_AUDIT_UPLOADS = DEMO_SCANS.map((scan, index) => {
  const patient = DEMO_PATIENTS.find(item => item.patientId === scan.patientId) || null;
  return {
    id: `demo-log-upload-${scan.id}`,
    timestamp: new Date(`${scan.date}T09:${20 + index}:00.000Z`).toISOString(),
    userId: patient?.userId || scan.patientId,
    userName: patient?.name || 'Sample patient',
    role: 'nurse',
    action: 'UPLOAD_SCAN',
    status: 'success',
    details: `Uploaded ${String(scan.scanType).replace('Sample ', '')} scan (${scan.id})`,
    ip: `10.0.0.${40 + index}`,
    device: index % 3 === 0 ? 'Mobile' : 'Desktop',
    route: '/',
    sessionId: DEMO_SESSION_ID,
    metadata: {},
    sample: true,
  };
});

const DEMO_AUDIT_LOGS = [...DEMO_AUDIT_ROWS, ...DEMO_AUDIT_UPLOADS].sort(
  (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
);

// ==================== SESSION HELPERS ====================

export const getAllDemoUsers = () => [
  ...DEMO_ADMINS,
  ...DEMO_DOCTORS,
  ...DEMO_NURSES,
  ...DEMO_PATIENTS,
];

export const demoUserForRole = (role = 'doctor') => {
  const base =
    role === 'admin'
      ? DEMO_ADMINS[0]
      : role === 'nurse'
        ? DEMO_NURSES[0]
        : role === 'patient'
          ? DEMO_PATIENTS[0]
          : DEMO_DOCTORS[0];

  return {
    ...base,
    demo: true,
    sessionId: DEMO_SESSION_ID,
    loginTime: new Date().toISOString(),
  };
};

/**
 * Turns demo mode on for this browser tab and stores the demo session the same
 * way a real login does, so a page reload restores the visitor into the demo.
 */
export const startDemoSession = (role = 'doctor') => {
  const user = demoUserForRole(role);
  try {
    sessionStorage.setItem(DEMO_FLAG_KEY, 'true');
    sessionStorage.setItem(TOKEN_KEY, DEMO_TOKEN);
    sessionStorage.setItem('secure_user', JSON.stringify(user));
    localStorage.setItem('last_activity', Date.now().toString());
  } catch {
    // storage unavailable - the demo will still run for this page view
  }
  return user;
};

// ==================== SAMPLE DATA LOOKUPS ====================

const storedDemoState = readDemoState();

let demoScans = (Array.isArray(storedDemoState.scans) ? storedDemoState.scans : DEMO_SCANS).map(
  scan => ({ ...scan })
);
let demoRequests = (
  Array.isArray(storedDemoState.requests) ? storedDemoState.requests : DEMO_ACCESS_REQUESTS
).map(request => ({ ...request }));

const persistDemoState = () => writeDemoState({ scans: demoScans, requests: demoRequests });

const scansForPatient = patientId =>
  demoScans
    .filter(scan => String(scan.patientId) === String(patientId))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

const findPatient = patientId =>
  DEMO_PATIENTS.find(
    patient =>
      String(patient.patientId) === String(patientId) || String(patient.id) === String(patientId)
  ) || null;

const parseBody = body => {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
};

/**
 * Answers an API call locally, in the same shape the real API answers with.
 * Unknown routes return an empty object instead of failing the screen.
 */
export const resolveDemoRequest = (path, options = {}) => {
  const cleanPath =
    String(path || '')
      .split('?')[0]
      .replace(/\/+$/, '') || '/';
  const method = String(options.method || 'GET').toUpperCase();
  const body = parseBody(options.body);
  const currentUser = readSessionUser();

  // ---- auth ----
  if (cleanPath === '/auth/login' && method === 'POST') {
    return { token: DEMO_TOKEN, user: demoUserForRole(body.role || 'doctor') };
  }
  if (cleanPath === '/auth/me') {
    return { user: currentUser || demoUserForRole('doctor') };
  }
  if (cleanPath === '/auth/logout') {
    return { ok: true };
  }
  if (cleanPath === '/auth/register') {
    return { user: { ...body, id: body.userId || 'PT-2026-900', demo: true } };
  }

  // ---- users ----
  if (cleanPath === '/users' && method === 'GET') {
    return { users: getAllDemoUsers() };
  }
  if (/^\/users\/[^/]+$/.test(cleanPath) && method === 'DELETE') {
    return { ok: true };
  }

  // ---- patients ----
  if (cleanPath === '/patients' && method === 'GET') {
    return { patients: DEMO_PATIENTS };
  }
  const patientScansMatch = cleanPath.match(/^\/patients\/([^/]+)\/scans$/);
  if (patientScansMatch) {
    return { scans: scansForPatient(patientScansMatch[1]) };
  }
  const patientRequestsMatch = cleanPath.match(/^\/patients\/([^/]+)\/access-requests$/);
  if (patientRequestsMatch) {
    return {
      requests: demoRequests.filter(
        request => String(request.patientId) === String(patientRequestsMatch[1])
      ),
    };
  }
  const patientMatch = cleanPath.match(/^\/patients\/([^/]+)$/);
  if (patientMatch) {
    const patient = findPatient(patientMatch[1]) || currentUser;
    if (method === 'PUT') return { patient: { ...patient, ...body } };
    return { patient };
  }

  // ---- doctors ----
  if (cleanPath === '/doctors' && method === 'GET') {
    return { doctors: DEMO_DOCTORS };
  }
  if (cleanPath === '/doctors/access-requests') {
    if (method === 'POST') {
      const doctor = currentUser || DEMO_DOCTORS[0];
      const patient = findPatient(body.patientId);
      const request = {
        id: `AR-DEMO-${Date.now()}`,
        requestingDoctorId: doctor.userId || doctor.id,
        requestingDoctorName: doctor.name,
        patientId: body.patientId,
        patientName: patient?.name || body.patientId,
        primaryDoctorId: patient?.assignedDoctorId || null,
        primaryDoctorName: patient?.assignedDoctorName || null,
        reason: body.reason || '',
        status: 'pending',
        requestDate: new Date().toISOString(),
        reviewNotes: '',
        expiryDate: null,
        sample: true,
      };
      demoRequests = [request, ...demoRequests];
      persistDemoState();
      return { request };
    }
    return { requests: demoRequests };
  }
  const doctorPatientsMatch = cleanPath.match(/^\/doctors\/([^/]+)\/patients$/);
  if (doctorPatientsMatch) {
    return {
      patients: DEMO_PATIENTS.filter(
        patient => String(patient.assignedDoctorId) === String(doctorPatientsMatch[1])
      ),
    };
  }
  const doctorMatch = cleanPath.match(/^\/doctors\/([^/]+)$/);
  if (doctorMatch) {
    return {
      doctor:
        DEMO_DOCTORS.find(
          doctor =>
            String(doctor.id) === String(doctorMatch[1]) ||
            String(doctor.userId) === String(doctorMatch[1])
        ) || null,
    };
  }

  // ---- access requests ----
  if (cleanPath === '/access-requests') {
    return { requests: demoRequests };
  }
  const accessRequestMatch = cleanPath.match(/^\/access-requests\/([^/]+)$/);
  if (accessRequestMatch) {
    const id = accessRequestMatch[1];
    demoRequests = demoRequests.map(request =>
      String(request.id) === String(id)
        ? {
            ...request,
            status: body.status || request.status,
            reviewNotes: body.reviewNotes || request.reviewNotes,
            expiryDate:
              body.status === 'approved'
                ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
                : request.expiryDate,
          }
        : request
    );
    return { request: demoRequests.find(request => String(request.id) === String(id)) || null };
  }

  // ---- scans ----
  if (cleanPath === '/scans' && method === 'GET') {
    return { scans: demoScans };
  }
  if (cleanPath === '/scans/upload' && method === 'POST') {
    const scan = {
      id: 900 + demoScans.length,
      patientId: body.patientId || currentUser?.userId || 'PT-2026-001',
      date: new Date().toISOString().slice(0, 10),
      scanType: body.scanType ? `${body.scanType} (sample)` : 'Sample scan',
      result: 'Pending review',
      confidence: 0,
      doctorReview: null,
      notes: `Uploaded in demo mode (${body.fileName || 'sample file'}). Sample record, not analysed.`,
      status: 'pending',
      sample: true,
      // The file's own header and image, kept so the results screen can show
      // the study that was actually opened.
      dicomMeta: body.dicomMeta || null,
      dicomImage: body.dicomImage || body.imageBase64 || null,
      dicomFileSize: body.dicomFileSize || null,
      fileName: body.fileName || null,
    };
    demoScans = [scan, ...demoScans];
    return { scan };
  }
  const scanMatch = cleanPath.match(/^\/scans\/([^/]+)$/);
  if (scanMatch) {
    const id = scanMatch[1];
    const scan = demoScans.find(item => String(item.id) === String(id)) || null;
    if (method === 'PUT') {
      demoScans = demoScans.map(item =>
        String(item.id) === String(id) ? { ...item, ...body } : item
      );
      persistDemoState();
      return { scan: demoScans.find(item => String(item.id) === String(id)) || scan };
    }
    if (method === 'DELETE') return { ok: true };
    return { scan };
  }

  // ---- messages ----
  if (cleanPath === '/messages') {
    if (method === 'POST') {
      const message = {
        id: `MSG-DEMO-${Date.now()}`,
        senderId: currentUser?.userId || currentUser?.id,
        senderName: currentUser?.name,
        receiverId: body.receiverId,
        content: body.content,
        read: false,
        createdAt: new Date().toISOString(),
        sample: true,
      };
      DEMO_MESSAGES.push(message);
      return { message };
    }
    return { messages: DEMO_MESSAGES };
  }
  const messageReadMatch = cleanPath.match(/^\/messages\/([^/]+)\/read$/);
  if (messageReadMatch) {
    return { message: DEMO_MESSAGES.find(message => message.id === messageReadMatch[1]) || null };
  }
  const messageMatch = cleanPath.match(/^\/messages\/([^/]+)$/);
  if (messageMatch) {
    if (method === 'DELETE') return { ok: true };
    return {
      messages: DEMO_MESSAGES.filter(
        message => message.senderId === messageMatch[1] || message.receiverId === messageMatch[1]
      ),
    };
  }

  return {};
};

// ==================== ANALYTICS / AUDIT (read-only screens) ====================

const DEMO_HOURLY_LOAD = Array.from({ length: 24 }, (_, hour) => ({
  hour: `${String(hour).padStart(2, '0')}:00`,
  active: hour >= 8 && hour <= 17 ? 2 + ((hour * 3) % 5) : (hour * 2) % 3,
  logins: hour >= 8 && hour <= 17 ? 1 + ((hour * 5) % 4) : hour % 2,
}));

const DEMO_DAILY_ACTIVITY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => ({
  day,
  events: 24 + index * 7,
  failed: index % 3,
}));

const DEMO_ACTION_BREAKDOWN = [
  { name: 'LOGIN', value: 42 },
  { name: 'VIEW_RESULTS', value: 31 },
  { name: 'UPLOAD_SCAN', value: 18 },
  { name: 'ACCESS_REQUEST', value: 9 },
  { name: 'LOGOUT', value: 7 },
  { name: 'LOGIN_FAILED', value: 3 },
];

/**
 * Sample answers for the audit / analytics screens, which fetch on their own
 * instead of going through `utils/api.js`.
 */
export const resolveDemoAnalytics = path => {
  const cleanPath = String(path || '')
    .split('?')[0]
    .replace(/\/+$/, '');

  if (cleanPath === '/logs/audit') {
    return { logs: DEMO_AUDIT_LOGS };
  }

  if (cleanPath === '/analytics/summary') {
    // Counted from the audit log itself, so the summary and the log cannot
    // disagree about how many uploads or logins happened.
    const uploadsCount = DEMO_AUDIT_LOGS.filter(log => log.action === 'UPLOAD_SCAN').length;
    const successLogins = DEMO_AUDIT_LOGS.filter(
      log => log.action === 'LOGIN' && log.status === 'success'
    ).length;
    const failedLogins = DEMO_AUDIT_LOGS.filter(log => log.action === 'LOGIN_FAILED').length;
    return {
      summary: {
        totalEvents: DEMO_AUDIT_LOGS.length,
        activeUsers: 3,
        successLogins,
        failedLogins,
        uploadsCount,
        peakHour: { hour: '11:00', logins: 5 },
      },
      hourlyLoad: DEMO_HOURLY_LOAD,
      dailyActivity: DEMO_DAILY_ACTIVITY,
      actionBreakdown: DEMO_ACTION_BREAKDOWN,
    };
  }

  // Anything else (recognition events, etc.) falls back to the screens' own
  // local demo data.
  return null;
};

// ==================== DEMO CHAT REPLY ====================

export const DEMO_CHAT_REPLY = {
  en: 'Demo mode: I am a placeholder assistant, so I cannot give medical advice. The real assistant needs the Noura AI backend. This demo only shows the app screens with sample data.',
  ar: 'ده وضع تجريبي: أنا مساعد وهمي، ومش هقدر أدي نصيحة طبية. المساعد الحقيقي محتاج سيرفر Noura AI. العرض التجريبي ده بيوري شاشات التطبيق ببيانات تجريبية بس.',
};

// ==================== UI TEXT ====================

export const DEMO_STRINGS = {
  en: {
    or: 'or',
    enter: 'Enter demo',
    enterHint: 'No backend needed. Opens the app with sample data so you can look around.',
    badge: 'Interface demo',
    bannerNotice:
      'Sample data only. The detection models are not running in this published build (they run locally), so uploads here are not analysed.',
    buildNote:
      'This published build is the interface only: the detection models run locally on the project machine, so nothing uploaded here is analysed.',
    bannerSwitch: 'Switch view:',
    exit: 'Exit demo',
    roleNames: { doctor: 'Doctor', nurse: 'Nurse', patient: 'Patient', admin: 'Admin' },
  },
  ar: {
    or: 'أو',
    enter: 'دخول العرض التجريبي',
    enterHint: 'مش محتاج سيرفر. بيفتح التطبيق ببيانات تجريبية علشان تتفرج على الشاشات.',
    badge: 'عرض للواجهة',
    bannerNotice:
      'بيانات تجريبية فقط، والكشف مش شغال في النسخة المنشورة دي — الموديلات بتشتغل محليًا، وأي رفع هنا مش بيتحلل.',
    buildNote:
      'النسخة المنشورة دي واجهة التطبيق بس: موديلات الكشف بتشتغل محليًا على جهاز المشروع، فأي حاجة تترفع هنا مش بتتحلل.',
    bannerSwitch: 'بدّل الشاشة:',
    exit: 'خروج من العرض',
    roleNames: { doctor: 'طبيب', nurse: 'ممرضة', patient: 'مريض', admin: 'مدير' },
  },
};

// ==================== IMAGING STUDIES (SAMPLE) ====================
/**
 * What the results page shows for each published demo scan: a synthetic image
 * with the region the model marked, the study facts a radiologist reads, and
 * the numbers in the report with where each one comes from.
 *
 * The images are generated for this demo, not patient scans, and the numbers
 * are sample values from this file, not model output.
 */
const SRC_DEMO = 'Sample value in the demo data set';
const SRC_DEMO_AR = 'قيمة تجريبية من ملف البيانات';
const SRC_ROI = 'Coordinates of the marked box in the demo data set';
const SRC_ROI_AR = 'إحداثيات المربع المحدد في ملف البيانات';

const sampleValues = ({ confidence, lesion, box }) => [
  {
    what: 'Detection confidence',
    whatAr: 'ثقة الكشف',
    value: `${confidence}%`,
    source: SRC_DEMO,
    sourceAr: SRC_DEMO_AR,
  },
  {
    what: 'Lesion size',
    whatAr: 'حجم الإصابة',
    value: lesion,
    source: SRC_DEMO,
    sourceAr: SRC_DEMO_AR,
  },
  {
    what: 'Marked box',
    whatAr: 'المربع المحدد',
    value: box,
    source: SRC_ROI,
    sourceAr: SRC_ROI_AR,
  },
];

export const DEMO_STUDIES = {
  '101': {
    patientName: 'Mariam Adel',
    patientId: 'PT-2026-001',
    studyLabel: 'Screening mammogram, left breast, CC view',
    studyLabelAr: 'ماموجرام فحص، الثدي الأيسر، مشهد CC',
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Left',
    lateralityAr: 'يسار',
    view: 'CC',
    viewAr: 'CC',
    studyDate: '2026-11-18',
    accession: 'ACC-2026-1118-01',
    image: '/assets/samples/mammogram-cc.jpg',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    imageNoteAr: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    roi: { x: 58.6, y: 28.9, w: 13.3, h: 13.7 },
    sampleValues: sampleValues({
      confidence: 88,
      lesion: '14 mm',
      box: '68 × 70 px',
    }),
  },
  '102': {
    patientName: 'Mariam Adel',
    patientId: 'PT-2026-001',
    studyLabel: 'Low-dose CT chest, axial slice',
    studyLabelAr: 'أشعة مقطعية منخفضة الجرعة على الصدر، مقطع محوري',
    modality: 'CT',
    modalityAr: 'أشعة مقطعية',
    bodyPart: 'Chest',
    bodyPartAr: 'الصدر',
    laterality: 'Bilateral',
    lateralityAr: 'الجانبين',
    view: 'Axial',
    viewAr: 'محوري',
    studyDate: '2026-06-03',
    accession: 'ACC-2026-0603-02',
    image: '/assets/samples/chest-ct-axial.jpg',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    imageNoteAr: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    roi: { x: 35.2, y: 37.1, w: 7.8, h: 7.8 },
    sampleValues: sampleValues({
      confidence: 71,
      lesion: '9 mm nodule',
      box: '40 × 40 px',
    }),
  },
  '103': {
    patientName: 'Mariam Adel',
    patientId: 'PT-2026-001',
    studyLabel: 'Screening mammogram, right breast, MLO view',
    studyLabelAr: 'ماموجرام فحص، الثدي الأيمن، مشهد MLO',
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Right',
    lateralityAr: 'يمين',
    view: 'MLO',
    viewAr: 'MLO',
    studyDate: '2026-02-11',
    accession: 'ACC-2026-0211-03',
    image: '/assets/samples/mammogram-cc.jpg',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    imageNoteAr: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    roi: { x: 58.6, y: 28.9, w: 13.3, h: 13.7 },
    sampleValues: sampleValues({
      confidence: 63,
      lesion: '6 mm',
      box: '68 × 70 px',
    }),
  },
  '104': {
    patientName: 'Yasmin Tarek',
    patientId: 'PT-2026-002',
    studyLabel: 'Diagnostic mammogram, right breast, CC view',
    studyLabelAr: 'ماموجرام تشخيصي، الثدي الأيمن، مشهد CC',
    modality: 'Mammography',
    modalityAr: 'ماموجرام',
    bodyPart: 'Breast',
    bodyPartAr: 'الثدي',
    laterality: 'Right',
    lateralityAr: 'يمين',
    view: 'CC',
    viewAr: 'CC',
    studyDate: '2026-12-02',
    accession: 'ACC-2026-1202-04',
    image: '/assets/samples/mammogram-cc.jpg',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    imageNoteAr: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    roi: { x: 58.6, y: 28.9, w: 13.3, h: 13.7 },
    sampleValues: sampleValues({
      confidence: 68,
      lesion: '17 mm',
      box: '68 × 70 px',
    }),
  },
  '105': {
    patientName: 'Salma Hesham',
    patientId: 'PT-2026-003',
    studyLabel: 'Dermoscopy, upper back lesion',
    studyLabelAr: 'تنظير جلدي، إصابة في أعلى الظهر',
    modality: 'Dermoscopy',
    modalityAr: 'تنظير جلدي',
    bodyPart: 'Skin',
    bodyPartAr: 'الجلد',
    laterality: 'Midline',
    lateralityAr: 'وسط',
    view: 'Polarised',
    viewAr: 'مستقطب',
    studyDate: '2026-12-10',
    accession: 'ACC-2026-1210-05',
    image: '/assets/samples/skin-dermoscopy.jpg',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    imageNoteAr: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    roi: { x: 42.2, y: 36.3, w: 25.8, h: 25.8 },
    sampleValues: sampleValues({
      confidence: 91,
      lesion: '11 mm',
      box: '132 × 132 px',
    }),
  },
  '106': {
    patientName: 'Dina Mahmoud',
    patientId: 'PT-2026-004',
    studyLabel: 'Brain MRI, axial slice',
    studyLabelAr: 'رنين مغناطيسي على المخ، مقطع محوري',
    modality: 'MRI',
    modalityAr: 'رنين مغناطيسي',
    bodyPart: 'Brain',
    bodyPartAr: 'المخ',
    laterality: 'Left',
    lateralityAr: 'يسار',
    view: 'Axial',
    viewAr: 'محوري',
    studyDate: '2026-10-07',
    accession: 'ACC-2026-1007-06',
    image: '/assets/samples/brain-mri-axial.jpg',
    imageNote: 'Synthetic sample image generated for this demo. Not a patient scan.',
    imageNoteAr: 'صورة تجريبية مُولَّدة للعرض. مش صورة مريض حقيقي.',
    roi: { x: 52.0, y: 31.6, w: 13.6, h: 14.5 },
    sampleValues: sampleValues({
      confidence: 84,
      lesion: '22 mm',
      box: '70 × 74 px',
    }),
  },
};

/**
 * The doctor's worklist: one row per sample study, with the facts a worklist
 * shows (modality, body part, study date, status, who it is assigned to).
 * Front-end only: every value comes from the sample data above.
 */
const DEMO_NAME_AR = {
  'Mariam Adel': 'مريم عادل',
  'Yasmin Tarek': 'ياسمين طارق',
  'Salma Hesham': 'سلمى هشام',
  'Dina Mahmoud': 'دينا محمود',
  'Dr. Salma Adel': 'د. سلمى عادل',
  'Dr. Karim Fahmy': 'د. كريم فهمي',
  Unassigned: 'غير مسند',
};

export const getDemoWorklist = () =>
  DEMO_SCANS.map(scan => {
    const study = DEMO_STUDIES[String(scan.id)] || null;
    const patient = DEMO_PATIENTS.find(item => item.patientId === scan.patientId) || null;
    return {
      scanId: scan.id,
      patientName: study?.patientName || patient?.name || 'Sample patient',
      patientNameAr:
        DEMO_NAME_AR[study?.patientName || patient?.name] ||
        study?.patientName ||
        patient?.name ||
        'مريض تجريبي',
      patientId: scan.patientId,
      modality: study?.modality || 'Imaging',
      modalityAr: study?.modalityAr || 'أشعة',
      bodyPart: study?.bodyPart || '—',
      bodyPartAr: study?.bodyPartAr || '—',
      laterality: study?.laterality || '—',
      lateralityAr: study?.lateralityAr || '—',
      view: study?.view || '—',
      viewAr: study?.viewAr || '—',
      studyDate: study?.studyDate || scan.date,
      status: scan.doctorReview ? 'reviewed' : 'awaiting',
      assignedTo: patient?.assignedDoctorName || 'Unassigned',
      assignedToAr: DEMO_NAME_AR[patient?.assignedDoctorName] || patient?.assignedDoctorName || 'غير مسند',
      confidence: scan.confidence,
      result: scan.result,
    };
  }).sort((a, b) => (a.studyDate < b.studyDate ? 1 : -1));

export const demoNameAr = name => DEMO_NAME_AR[name] || name;

export const getDemoStudy = scanId =>
  scanId === null || scanId === undefined ? null : DEMO_STUDIES[String(scanId)] || null;
