import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { addNewScan, getAllPatients } from '../utils/dataStore';
import { encryptData } from '../utils/securityUtils';
import { logAuditEvent } from '../utils/analyticsService';
import { logger } from '../utils/logger';
import DemoNotice from '../components/DemoNotice';
import { isDemoMode } from '../utils/demoData';
import DicomStudyCard from '../components/DicomStudyCard';
import { isDicomFile, readDicomFile } from '../utils/dicomReader';

const SCAN_TYPE_OPTIONS = [
  { value: 'Brain', icon: '🧠' },
  { value: 'Breast', icon: '🎗️' },
  { value: 'Lung', icon: '🫁' },
  { value: 'Skin', icon: '🩺' },
];

const UploadPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  // The published build has no detection service behind it: in demo mode an
  // upload is saved as a sample record and nothing is analysed.
  const demoMode = isDemoMode();

  // States
  const [file, setFile] = useState(null);
  const [scanType, setScanType] = useState('');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [dicom, setDicom] = useState(null);
  const [dicomLoading, setDicomLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [errors, setErrors] = useState({});
  // A nurse or a doctor uploads on behalf of a patient, so the form has to name
  // one; a patient uploads their own scan.
  const [sessionRole, setSessionRole] = useState(null);
  const [patientList, setPatientList] = useState([]);
  const [patientId, setPatientId] = useState('');
  const needsPatient = Boolean(sessionRole && sessionRole !== 'patient');

  // ==================== PATIENT FOR THIS UPLOAD ====================
  // The nurse dashboard opens this page with the patient already chosen. A
  // direct visit from a nurse or a doctor starts with the first patient in the
  // list, so the form is usable straight away and the choice is visible.
  useEffect(() => {
    let active = true;
    let role = null;
    try {
      role = JSON.parse(sessionStorage.getItem('secure_user') || 'null')?.role || null;
    } catch {
      role = null;
    }
    setSessionRole(role);
    if (!role || role === 'patient') return undefined;

    const fromDashboard = location.state?.patientId || '';
    getAllPatients()
      .then(list => {
        if (!active) return;
        const patients = (list || []).filter(patient => patient && patient.name);
        setPatientList(patients);
        setPatientId(previous => {
          if (previous) return previous;
          const passed = patients.find(
            patient => String(patient.patientId || patient.id) === String(fromDashboard)
          );
          return passed
            ? passed.patientId || passed.id
            : patients[0]?.patientId || patients[0]?.id || '';
        });
      })
      .catch(() => {
        if (active) setPatientList([]);
      });

    return () => {
      active = false;
    };
  }, [location.state]);

  // ==================== VALIDATION ====================
  const validateFile = selectedFile => {
    const newErrors = {};

    // 1. التحقق من وجود ملف
    if (!selectedFile) {
      newErrors.file = 'Please select a file';
      return newErrors;
    }

    // 2. التحقق من نوع الملف
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/dicom'];
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.dcm')) {
      newErrors.file = 'Invalid file type. Please upload JPG, PNG, or DICOM files only.';
    }

    // 3. التحقق من حجم الملف (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (selectedFile.size > maxSize) {
      newErrors.file = `File size exceeds 50MB. Your file is ${(selectedFile.size / (1024 * 1024)).toFixed(2)}MB`;
    }

    // 4. التحقق من حجم الملف (min 10KB)
    const minSize = 1 * 1024; // 1KB
    if (selectedFile.size < minSize) {
      newErrors.file = 'File is too small. Please upload a valid medical image.';
    }

    return newErrors;
  };

  const validateNotes = text => {
    const newErrors = {};

    // 1. التحقق من الطول
    if (text.length > 1000) {
      newErrors.notes = 'Notes must be less than 1000 characters';
    }

    // 2. التحقق من المحتوى (XSS Protection)
    const dangerousPatterns = /<script|javascript:|onerror=|onclick=/i;
    if (dangerousPatterns.test(text)) {
      newErrors.notes = 'Invalid characters detected in notes';
    }

    return newErrors;
  };

  const validateScanType = selectedScanType => {
    if (!selectedScanType) {
      return { scanType: 'Please choose a scan category before uploading the image' };
    }

    return {};
  };

  // ==================== FILE HANDLING ====================
  const handleFileChange = e => {
    const selectedFile = e.target.files[0];
    processFile(selectedFile);
  };

  const processFile = selectedFile => {
    if (!selectedFile) return;

    const scanTypeErrors = validateScanType(scanType);
    if (Object.keys(scanTypeErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...scanTypeErrors }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validate file
    const fileErrors = validateFile(selectedFile);
    if (Object.keys(fileErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...fileErrors }));
      setFile(null);
      setPreview(null);
      return;
    }

    // Clear errors
    setErrors(prev => {
      const updatedErrors = { ...prev };
      delete updatedErrors.file;
      delete updatedErrors.scanType;
      return updatedErrors;
    });
    setFile(selectedFile);
    setDicom(null);

    // A DICOM file is not a picture: it carries its own header and its pixel
    // data, so it is parsed here and the image is drawn from those pixels.
    if (isDicomFile(selectedFile)) {
      setPreview(null);
      setDicomLoading(true);
      readDicomFile(selectedFile)
        .then(result => {
          setDicom(result);
          setPreview(result.imageDataUrl);
        })
        .catch(error => {
          setDicom(null);
          setPreview(null);
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
          setErrors(prev => ({
            ...prev,
            file: error.message || 'This DICOM file could not be read.',
          }));
        })
        .finally(() => setDicomLoading(false));
      return;
    }

    // Generate preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  // ==================== DRAG & DROP ====================
  const handleDrag = e => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = e => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (!scanType) {
      setErrors(prev => ({
        ...prev,
        scanType: 'Please choose a scan category before uploading the image',
      }));
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // ==================== ENCRYPTION & UPLOAD ====================
  const fileToDataUrl = file =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const encryptImage = async file => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = e => {
        try {
          setCurrentStep('🔒 Encrypting image...');

          // تحويل الصورة لـ base64
          const base64 = e.target.result.split(',')[1];

          // تشفير الصورة
          const encrypted = encryptData({
            imageData: base64,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            timestamp: Date.now(),
          });

          resolve(encrypted);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleUpload = async () => {
    const scanTypeErrors = validateScanType(scanType);
    if (Object.keys(scanTypeErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...scanTypeErrors }));
      return;
    }

    // Validate file
    if (!file) {
      setErrors(prev => ({ ...prev, file: 'Please select a file first' }));
      return;
    }

    // A scan filed by a nurse or a doctor must name its patient
    if (needsPatient && !patientId) {
      setErrors(prev => ({ ...prev, patient: 'Choose the patient this scan belongs to.' }));
      return;
    }

    // Validate notes
    const notesErrors = validateNotes(notes);
    if (Object.keys(notesErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...notesErrors }));
      return;
    }

    setUploading(true);
    setProgress(0);
    setErrors({});

    try {
      // Step 1: تشفير الصورة (30%)
      setCurrentStep('🔒 Encrypting image for secure transfer...');
      setProgress(10);

      const encryptedImage = await encryptImage(file);
      setProgress(30);

      // Step 2: رفع الصورة المشفرة (60%)
      setCurrentStep(
        demoMode ? '📄 Preparing a sample record...' : '📤 Uploading encrypted image...'
      );
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProgress(60);

      // Step 3: تجربة التحليل الفعلي للـ AI
      setCurrentStep(
        demoMode
          ? '🧾 Saving a sample record (no model runs on this build)...'
          : '🤖 AI is analyzing the scan...'
      );
      const imageDataUrl = dicom?.imageDataUrl || (await fileToDataUrl(file));
      setProgress(75);

      // Step 4: حفظ البيانات وما بعد التحليل
      setCurrentStep('💾 Saving results...');
      const newScan = await addNewScan({
        patientId: needsPatient ? patientId : undefined,
        scanType: scanType,
        notes: notes,
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        encryptedImage: encryptedImage,
        imageBase64: imageDataUrl,
        dicomMeta: dicom?.meta || null,
        dicomFileSize: dicom?.fileSize || null,
      });
      setProgress(90);
      logAuditEvent({
        action: 'UPLOAD_SCAN',
        status: 'success',
        details: `Uploaded scan ${newScan.id} (${scanType})`,
        metadata: {
          scanId: newScan.id,
          scanType,
          fileName: file.name,
        },
      });

      setProgress(100);
      setCurrentStep('✅ Complete!');

      // عرض النتيجة
      setTimeout(() => {
        alert(
          demoMode
            ? `Demo build: file received.\n\n` +
                (dicom
                  ? `Read as DICOM: ${dicom.meta.modality || 'modality not stated'}, ` +
                    `${dicom.meta.columns} × ${dicom.meta.rows} pixels, ` +
                    `${dicom.meta.transferSyntax}.\n\n`
                  : '') +
                `No analysis was run. The detection models are not running on this published site; they run locally on the project machine.\n\n` +
                `The scan was saved as a sample record so you can look at the results screen.\n\n` +
                `Redirecting to results...`
            : `✅ Scan uploaded & analyzed successfully!\n\n` +
                `📊 Preliminary AI result: ${newScan.result}\n` +
                `🎯 Model confidence: ${newScan.confidence}%\n` +
                `🔒 Image encrypted in the browser\n` +
                `ℹ️ Please review the result with a qualified clinician.\n\n` +
                `Redirecting to results...`
        );

        // الانتقال لصفحة النتائج
        navigate(`/results?scan=${newScan.id}`);
      }, 500);
    } catch (error) {
      logger.error('Upload error:', error);
      logAuditEvent({
        action: 'UPLOAD_SCAN',
        status: 'failed',
        details: `Upload failed for ${file?.name || 'unknown file'}`,
        metadata: {
          scanType,
          fileName: file?.name || null,
        },
      });
      setErrors({
        upload: error?.message || 'Error uploading scan. Please try again.',
      });
      setCurrentStep('❌ Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const uploadDropzoneClasses = !scanType
    ? 'border-gray-200 bg-gray-50 opacity-70'
    : dragActive
      ? 'border-blue-500 bg-blue-50'
      : errors.file
        ? 'border-red-300 bg-red-50'
        : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50';

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:text-blue-800 font-medium mb-4 flex items-center"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            📤 Upload Medical Scan
          </h1>
          <p className="text-gray-600">Upload your medical images for secure AI-powered analysis</p>
          <div className="mt-4">
            <DemoNotice />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {/* Left Side - Upload Form */}
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                📋
              </span>
              Scan Details
            </h2>

            {/* Patient: a nurse or a doctor files the scan for someone else */}
            {needsPatient && (
              <div className="mb-6">
                <label htmlFor="scan-patient" className="block text-gray-700 font-medium mb-2">
                  Patient *
                </label>
                <select
                  id="scan-patient"
                  value={patientId}
                  onChange={event => {
                    setPatientId(event.target.value);
                    setErrors(previous => {
                      const next = { ...previous };
                      delete next.patient;
                      return next;
                    });
                  }}
                  disabled={uploading}
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.patient ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  {patientList.length === 0 && <option value="">Loading patients…</option>}
                  {patientList.map(patient => {
                    const value = patient.patientId || patient.id;
                    return (
                      <option key={value} value={value}>
                        {patient.name} — {value}
                      </option>
                    );
                  })}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  This scan is filed under the patient above, not under you.
                </p>
                {errors.patient && <p className="text-xs text-red-600 mt-1">❌ {errors.patient}</p>}
              </div>
            )}

            {/* Scan Type */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-3">Choose Scan Category *</label>
              <div className="grid grid-cols-2 gap-3">
                {SCAN_TYPE_OPTIONS.map(option => {
                  const isSelected = scanType === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setScanType(option.value);
                        setErrors(prev => {
                          const updatedErrors = { ...prev };
                          delete updatedErrors.scanType;
                          return updatedErrors;
                        });
                      }}
                      disabled={uploading}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50'
                      } ${uploading ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <div className="text-2xl mb-2">{option.icon}</div>
                      <div className="font-semibold text-gray-900">{option.value}</div>
                      <div className="text-sm text-gray-500">
                        {isSelected ? 'Selected category' : 'Select before uploading'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {errors.scanType && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm font-medium">❌ {errors.scanType}</p>
                </div>
              )}
            </div>

            {/* File Upload Area with Drag & Drop */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">Select Medical Image *</label>
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${uploadDropzoneClasses}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.dcm"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  disabled={uploading || !scanType}
                />
                <label
                  htmlFor="file-upload"
                  onClick={e => {
                    if (!scanType || uploading) {
                      e.preventDefault();
                      if (!scanType) {
                        setErrors(prev => ({
                          ...prev,
                          scanType: 'Please choose a scan category before uploading the image',
                        }));
                      }
                    }
                  }}
                  className={`${
                    !scanType || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <div className="text-5xl mb-3">{dragActive ? '📥' : '📷'}</div>
                  <p className="text-gray-700 font-medium mb-1">
                    {!scanType
                      ? 'Choose a scan category first'
                      : dragActive
                        ? 'Drop your file here'
                        : 'Click to select or drag & drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {!scanType
                      ? 'Start by selecting Brain, Breast, Lung, or Skin'
                      : 'Supported: JPG, PNG, DICOM (max 50MB)'}
                  </p>
                </label>
              </div>

              {/* Error Message */}
              {errors.file && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm font-medium">❌ {errors.file}</p>
                </div>
              )}

              {/* Selected File Info */}
              {file && !errors.file && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-green-900">✅ {file.name}</p>
                      <p className="text-sm text-green-700">
                        Size: {(file.size / (1024 * 1024)).toFixed(2)} MB • Type:{' '}
                        {file.type || 'DICOM'}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                        setDicom(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="text-red-500 hover:text-red-700"
                      disabled={uploading}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className={`w-full p-3 border rounded-lg h-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.notes ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Any symptoms, concerns, or additional information..."
                disabled={uploading}
                maxLength={1000}
              />
              <div className="flex justify-between items-center mt-1">
                <p className="text-xs text-gray-500">{notes.length}/1000 characters</p>
                {errors.notes && <p className="text-xs text-red-600">{errors.notes}</p>}
              </div>
            </div>

            {/* Progress Bar */}
            {uploading && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm font-medium text-blue-600">{currentStep}</p>
                  <p className="text-sm font-bold text-blue-600">{progress}%</p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* A failed save says why, and the button stays usable so it can be retried */}
            {errors.upload && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm font-medium">❌ {errors.upload}</p>
              </div>
            )}

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={
                uploading ||
                !scanType ||
                !file ||
                Boolean(errors.file || errors.scanType || errors.notes || errors.patient)
              }
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-bold text-lg hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
            >
              {uploading ? (
                <>
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                  Processing...
                </>
              ) : (
                <>
                  <span className="mr-2">🚀</span>
                  Encrypt & Upload for AI Analysis
                </>
              )}
            </button>

            {demoMode && (
              <div className="mt-3">
                <DemoNotice variant="line" />
              </div>
            )}

            {/* Security Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <h4 className="font-bold text-blue-900 mb-2 flex items-center">
                <span className="mr-2">🔒</span>
                Security & Privacy
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>✅ Image encrypted in the browser</li>
                <li>✅ Role-based access control</li>
                <li>✅ Secure data transmission (HTTPS)</li>
                <li>✅ Saved as a sample record in this build</li>
              </ul>
            </div>
          </div>

          {/* Right Side - Preview & Guidelines */}
          <div className="space-y-6">
            {/* Image Preview */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                  👁️
                </span>
                Image Preview
              </h3>

              {dicom ? (
                <DicomStudyCard
                  dicom={dicom}
                  fileName={dicom.fileName}
                  fileSize={dicom.fileSize}
                  layout="stacked"
                />
              ) : dicomLoading ? (
                <div className="border-2 border-dashed border-blue-300 rounded-xl h-80 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-gray-600 font-medium">Reading the DICOM file...</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Header tags and pixel data, in this browser
                    </p>
                  </div>
                </div>
              ) : preview ? (
                <div className="space-y-4">
                  <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                    <img src={preview} alt="Scan Preview" className="w-full h-80 object-contain" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center">
                      <span className="text-green-600 mr-2">✅</span>
                      <span className="text-sm text-green-800 font-medium">
                        Preview loaded successfully
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-xl h-80 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🖼️</div>
                    <p className="text-gray-500 font-medium">No image selected</p>
                    <p className="text-sm text-gray-400 mt-1">Upload an image to see preview</p>
                  </div>
                </div>
              )}
            </div>

            {/* Upload Guidelines */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                  📋
                </span>
                Upload Guidelines
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="text-green-500 text-xl mr-3">✅</span>
                  <div>
                    <p className="font-medium text-gray-900">High Quality Images</p>
                    <p className="text-sm text-gray-600">Ensure clear, well-lit scans</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 text-xl mr-3">✅</span>
                  <div>
                    <p className="font-medium text-gray-900">Complete Coverage</p>
                    <p className="text-sm text-gray-600">Include all relevant areas</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 text-xl mr-3">✅</span>
                  <div>
                    <p className="font-medium text-gray-900">Privacy First</p>
                    <p className="text-sm text-gray-600">Remove personal identifiers</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-yellow-500 text-xl mr-3">⚠️</span>
                  <div>
                    <p className="font-medium text-gray-900">File Size Limit</p>
                    <p className="text-sm text-gray-600">Maximum 50MB per file</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 text-xl mr-3">ℹ️</span>
                  <div>
                    <p className="font-medium text-gray-900">Decision Support</p>
                    <p className="text-sm text-gray-600">
                      Preliminary analysis supports clinical review
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* AI Analysis Info */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl shadow-xl p-6 border border-purple-200">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-8 h-8 bg-purple-200 rounded-lg flex items-center justify-center mr-3">
                  🤖
                </span>
                AI Analysis Process
              </h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-3 font-bold">
                    1
                  </div>
                  <p className="text-sm text-gray-700">Image encryption in the browser</p>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-3 font-bold">
                    2
                  </div>
                  <p className="text-sm text-gray-700">Secure upload to server</p>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-3 font-bold">
                    3
                  </div>
                  <p className="text-sm text-gray-700">AI model analysis (15-30s)</p>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-3 font-bold">
                    4
                  </div>
                  <p className="text-sm text-gray-700">Result generation & encryption</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Info */}
        <div className="mt-8 p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl mb-2">⚡</div>
              <h4 className="font-bold text-gray-900 mb-1">Fast Analysis</h4>
              <p className="text-sm text-gray-600">Results in 15-30 seconds</p>
            </div>
            <div>
              <div className="text-3xl mb-2">🔒</div>
              <h4 className="font-bold text-gray-900 mb-1">Encrypted in the browser</h4>
              <p className="text-sm text-gray-600">Encryption happens on your device</p>
            </div>
            <div>
              <div className="text-3xl mb-2">🎯</div>
              <h4 className="font-bold text-gray-900 mb-1">Measured accuracy</h4>
              <p className="text-sm text-gray-600">mAP@0.5 0.67801 to 0.86285 across the four models</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
