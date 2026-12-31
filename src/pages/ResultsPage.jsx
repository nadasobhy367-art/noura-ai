import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  getScanById,
  getCurrentPatientData,
  getPatientById,
  canDoctorAccessPatient,
} from '../utils/dataStore';
import { deriveRiskAssessment } from '../utils/riskAssessment';
import { secureGetItem } from '../utils/securityUtils';
import { logAuditEvent } from '../utils/analyticsService';
import DemoNotice, { DEMO_NOTICE_STRINGS } from '../components/DemoNotice';
import ImagingPanel from '../components/ImagingPanel';
import DicomStudyCard from '../components/DicomStudyCard';
import PreliminaryReadNotice from '../components/PreliminaryReadNotice';
import { isDemoMode, getDemoStudy, demoNameAr } from '../utils/demoData';
import { useLanguage } from '../contexts/LanguageContext';

const ResultsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isArabic } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [scanData, setScanData] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [accessMessage, setAccessMessage] = useState('');
  const [pageMessage, setPageMessage] = useState('');

  // Get user info securely
  const getUserInfo = () => {
    try {
      const userData = secureGetItem('user');
      if (userData) {
        return {
          name: userData.name || 'User',
          role: userData.role || 'patient',
          id: userData.userId || userData.id || 'PT-0000',
          specialty: userData.specialty || null,
        };
      }
    } catch {
      return { name: 'User', role: 'patient', id: 'PT-0000', specialty: null };
    }
    return { name: 'User', role: 'patient', id: 'PT-0000', specialty: null };
  };

  const { name: userName, role: userRole, id: userId, specialty: userSpecialty } = getUserInfo();

  // ==================== LOAD SCAN DATA ====================
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setAccessDenied(false);

      // Get scan ID from URL
      const params = new URLSearchParams(location.search);
      const scanId = params.get('scan');
      const patientId = params.get('patient');

      try {
        // Access Control Check for Doctors
        if (userRole === 'doctor' && patientId) {
          const access = await canDoctorAccessPatient(userId, patientId);

          if (!access.canAccess) {
            setAccessDenied(true);
            setAccessMessage(access.message);
            setLoading(false);
            return;
          }
        }

        let currentScan = null;

        if (scanId) {
          currentScan = await getScanById(parseInt(scanId));
        }

        // Get patient data
        const currentPatient = await getCurrentPatientData();

        // A scan a nurse or a doctor filed belongs to the patient on the scan,
        // not to the person who uploaded it.
        let scanPatient = null;
        if (currentScan?.patientId && String(currentScan.patientId) !== String(userId)) {
          scanPatient = await getPatientById(currentScan.patientId);
        }

        if (currentScan) {
          setScanData(currentScan);
          logAuditEvent({
            action: 'VIEW_RESULTS',
            status: 'success',
            details: `Viewed results for scan ${currentScan.id}`,
            metadata: {
              scanId: currentScan.id,
              patientId: currentPatient?.patientId || userId,
            },
          });

          const aiPrediction =
            currentScan.aiResult?.prediction &&
            String(currentScan.aiResult.prediction).toLowerCase() !== 'unknown'
              ? currentScan.aiResult.prediction
              : currentScan.aiResult?.cancerType;
          const aiConfidence = currentScan.aiResult?.confidence ?? currentScan.confidence;
          const isUncertain =
            String(aiPrediction || currentScan.result || '').toLowerCase() === 'uncertain' ||
            String(currentScan.aiResult?.riskLevel || '').toLowerCase() === 'unknown' ||
            Number(aiConfidence || 0) === 0;
          const { riskLevel: displayRiskLevel, riskScore: displayRiskScore } =
            deriveRiskAssessment(currentScan);

          // Generate AI result based on scan data
          const study = getDemoStudy(currentScan.id);
          setAiResult({
            id: `SCAN-${currentScan.id}`,
            scanId: currentScan.id,
            // The report is about the patient on the scan, not the person
            // reading it: a doctor's own name and ID must never land here.
            patientName:
              study?.patientName || scanPatient?.name || currentPatient?.name || userName,
            patientId:
              study?.patientId || scanPatient?.patientId || currentPatient?.patientId || userId,
            scanDate: currentScan.date,
            scanType: currentScan.scanType,
            uploadDate: currentScan.date,
            analysisDate: new Date().toISOString().split('T')[0] + ' 14:31:22',

            // AI Analysis Results
            detection:
              aiPrediction ||
              (currentScan.result === 'Normal'
                ? 'No suspicious pattern detected'
                : 'Follow-up recommended'),
            confidence: aiConfidence,
            riskLevel: displayRiskLevel,
            riskScore: displayRiskScore,

            // Detailed Findings
            findings: [
              {
                id: 1,
                area: 'Primary Scan Region',
                finding: isUncertain
                  ? currentScan.aiResult?.recommendation ||
                    'The model could not identify a reliable finding in this image'
                  : currentScan.result === 'Normal'
                    ? currentScan.aiResult?.recommendation ||
                      'No suspicious patterns were detected in the uploaded scan'
                    : 'Area should be reviewed by a clinician',
                significance: isUncertain
                  ? 'Unknown'
                  : currentScan.result === 'Normal'
                    ? 'Low'
                    : 'Medium',
                recommendation: isUncertain
                  ? 'Upload a clearer image or ask a clinician to review the scan'
                  : currentScan.result === 'Normal'
                    ? 'Routine follow-up in 12 months'
                    : 'Additional imaging recommended',
              },
            ],

            // Metrics
            metrics: {
              density: 'Moderate tissue variation observed',
              birads: currentScan.result === 'Normal' ? 'Low concern' : 'Needs follow-up',
              size: 'No dominant lesion identified',
              comparison: 'Compared with previous imaging studies',
            },

            // Recommendations
            recommendations:
              currentScan.result === 'Normal'
                ? [
                    'Continue routine screening as advised by your clinician',
                    'Track symptoms and follow routine checkups',
                    'Maintain healthy lifestyle and weight',
                    'Discuss the next scan timing with your care team',
                  ]
                : [
                    'Schedule follow-up imaging in 6 months',
                    'Consult your doctor to decide whether additional tests are needed',
                    'Monitor any new or changing symptoms',
                    'Consider ultrasound or MRI for further evaluation',
                  ],

            // Doctor Review
            doctorReview: currentScan.doctorReview
              ? {
                  reviewed: true,
                  doctorName: currentScan.doctor || 'د. أحمد محمود',
                  reviewDate: new Date().toISOString().split('T')[0] + ' 15:45:00',
                  notes: currentScan.doctorReview,
                  status: 'confirmed',
                }
              : null,
          });
        } else {
          logAuditEvent({
            action: 'VIEW_RESULTS',
            status: 'success',
            details: 'Viewed default results page (no specific scan)',
          });
          // Default result
          setAiResult({
            id: 'SCAN-' + Date.now(),
            patientName: userName,
            patientId: userId,
            scanDate: new Date().toISOString().split('T')[0],
            scanType: 'Medical Scan',
            detection: 'No scan selected',
            confidence: null,
            riskLevel: 'Unknown',
            riskScore: null,
            findings: [],
            metrics: {
              density: 'Moderate tissue variation',
              birads: 'Low concern',
              size: 'No dominant lesion',
              comparison: 'Stable',
            },
            recommendations: [],
          });
        }
      } catch {
        setPageMessage('Unable to load results right now.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [location, userName, userId, userRole]);

  // ==================== FORMATTING FUNCTIONS ====================
  const formatDate = dateString => {
    try {
      return new Date(dateString).toLocaleDateString(isArabic ? 'ar-EG-u-nu-latn' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (error) {
      return dateString;
    }
  };

  const formatDateTime = dateTimeString => {
    try {
      return new Date(dateTimeString.replace(' ', 'T')).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return dateTimeString;
    }
  };

  const getRiskColor = riskLevel => {
    switch (riskLevel) {
      case 'Low':
        return 'bg-green-100 text-green-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'High':
        return 'bg-red-100 text-red-800';
      case 'Unknown':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = confidence => {
    if (confidence >= 95) return 'text-green-600';
    if (confidence >= 85) return 'text-yellow-600';
    return 'text-red-600';
  };

  // ==================== PDF GENERATION ====================
  // The PDF is built from a report written for paper (see #pdf-report below),
  // not from a screenshot of the screen, so it always carries the demo notice,
  // the study facts, the image with its marked region, the sample-values table
  // and the "not a clinical result" footer.
  const generatePDF = async () => {
    if (!aiResult) {
      setPageMessage('No data available to generate PDF.');
      return;
    }

    setGeneratingPDF(true);

    try {
      const reportElement = document.getElementById('pdf-report');
      if (!reportElement) {
        throw new Error('Report element not found');
      }

      const canvas = await html2canvas(reportElement, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      // JPEG keeps the file to a couple of megabytes instead of a dozen.
      const imgData = canvas.toDataURL('image/jpeg', 0.85);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const usableHeight = pageHeight - margin * 2;

      let heightLeft = imgHeight;
      let position = margin;
      pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight);
      heightLeft -= usableHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + margin;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight);
        heightLeft -= usableHeight;
      }

      pdf.save(`NOURA-AI-demo-report-${aiResult.id}.pdf`);
      logAuditEvent({
        action: 'EXPORT_REPORT',
        status: 'success',
        details: `Exported PDF report for ${aiResult.id}`,
        metadata: {
          reportId: aiResult.id,
          patientId: aiResult.patientId,
        },
      });

      setPageMessage(
        isArabic ? 'تم تنزيل تقرير PDF (بيانات تجريبية).' : 'PDF report downloaded (sample data).'
      );
    } catch {
      logAuditEvent({
        action: 'EXPORT_REPORT',
        status: 'failed',
        details: `Failed PDF export for ${aiResult?.id || 'unknown report'}`,
      });
      setPageMessage('Error generating PDF. Please try again.');
    } finally {
      setGeneratingPDF(false);
    }
  };

  // ==================== RENDER ACCESS DENIED ====================
  if (accessDenied) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-red-200">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🚫</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600">{accessMessage}</p>
            </div>

            <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-red-800 text-sm">
                <strong>Security Notice:</strong> You do not have permission to view this patient's
                results. If you need access, please request it through the admin.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/doctor-dashboard')}
                className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => navigate(-1)}
                className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RENDER LOADING ====================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
        <div className="text-center">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-blue-100 rounded-full"></div>
            <div className="w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin absolute top-0"></div>
          </div>
          <p className="mt-6 text-gray-600 font-medium">Analyzing Medical Images...</p>
          <p className="text-gray-400 text-sm mt-2">
            AI is preparing a preliminary review for clinician confirmation
          </p>
        </div>
      </div>
    );
  }

  // ==================== RENDER CONTENT ====================
  const pdfStudy = getDemoStudy(aiResult?.scanId);
  const pdfNotice = isArabic ? DEMO_NOTICE_STRINGS.ar : DEMO_NOTICE_STRINGS.en;
  const pdfRows = [
    [
      isArabic ? 'المريض' : 'Patient',
      isArabic ? demoNameAr(aiResult?.patientName) : aiResult?.patientName,
    ],
    [isArabic ? 'رقم المريض' : 'Patient ID', aiResult?.patientId],
    [isArabic ? 'رقم الفحص' : 'Scan ID', aiResult?.id],
    [isArabic ? 'نوع الأشعة' : 'Modality', isArabic ? pdfStudy?.modalityAr : pdfStudy?.modality],
    [isArabic ? 'منطقة الجسم' : 'Body part', isArabic ? pdfStudy?.bodyPartAr : pdfStudy?.bodyPart],
    [isArabic ? 'الجانب' : 'Laterality', isArabic ? pdfStudy?.lateralityAr : pdfStudy?.laterality],
    [isArabic ? 'المشهد' : 'View', isArabic ? pdfStudy?.viewAr : pdfStudy?.view],
    [
      isArabic ? 'تاريخ الفحص' : 'Study date',
      pdfStudy?.studyDate || formatDate(aiResult?.scanDate || ''),
    ],
    [isArabic ? 'رقم الفحص بالمستشفى' : 'Accession', pdfStudy?.accession],
  ].filter(row => row[1]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 pt-14 md:pt-0">
        <div className="container mx-auto px-4 py-4 md:pr-60">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">📊</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AI Analysis Results</h1>
                <p className="text-xs text-gray-500">
                  {isArabic
                    ? demoNameAr(aiResult?.patientName) || '—'
                    : aiResult?.patientName || 'N/A'}{' '}
                  • {isArabic ? 'رقم المريض' : 'Patient ID'}: {aiResult?.patientId || 'N/A'}
                </p>
                <p className="text-[11px] text-gray-400">
                  {isArabic ? 'رقم الفحص' : 'Scan ID'}:{' '}
                  {scanData?.id ? `SCAN-${scanData.id}` : aiResult?.id || 'N/A'}
                  {aiResult?.scanDate
                    ? ` • ${isArabic ? 'تاريخ الفحص' : 'Study date'}: ${formatDate(aiResult.scanDate)}`
                    : ''}
                  {userRole === 'doctor' && userSpecialty
                    ? ` • ${isArabic ? 'القارئ' : 'Reading'}: ${userSpecialty}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {scanData && (
                <div className="hidden md:block text-sm text-gray-600">
                  <span className="font-medium">Scan Date:</span>{' '}
                  {formatDate(aiResult?.scanDate || '')}
                </div>
              )}
              <button
                onClick={() => navigate(-1)}
                className="text-gray-600 hover:text-blue-600 font-medium"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {pageMessage && (
            <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              {pageMessage}
            </div>
          )}

          {/* This build has no detection service: say so before the numbers */}
          {isDemoMode() && (
            <div className="mb-6">
              <DemoNotice />
            </div>
          )}

          {/* The output is a preliminary read that comes before a radiologist */}
          <PreliminaryReadNotice className="mb-6" />

          {/* Access Control Notice for Doctors */}
          {userRole === 'doctor' && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center">
                <span className="text-blue-600 mr-3">🔓</span>
                <div>
                  <p className="text-blue-700 font-medium">Access Control Active</p>
                  <p className="text-blue-600 text-sm">
                    You are viewing this patient's results with authorized access.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Report Header */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-8 text-white">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Preliminary AI Analysis Report</h2>
                  <p className="text-blue-100">
                    {isArabic
                      ? demoNameAr(aiResult?.patientName) || '—'
                      : aiResult?.patientName || 'N/A'}{' '}
                    • {isArabic ? 'رقم المريض' : 'ID'}: {aiResult?.patientId || 'N/A'} •{' '}
                    {formatDate(aiResult?.scanDate || '')}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                      {isArabic ? 'نوع الفحص' : 'Scan Type'}: {aiResult?.scanType || 'N/A'}
                    </span>
                    <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                      {isDemoMode()
                        ? isArabic
                          ? 'ثقة تجريبية'
                          : 'Sample confidence'
                        : isArabic
                          ? 'ثقة الموديل'
                          : 'Model confidence'}
                      :{' '}
                      {aiResult?.confidence === null || aiResult?.confidence === undefined
                        ? '—'
                        : `${aiResult.confidence}%`}
                    </span>
                    <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                      {isArabic ? 'النتيجة الأولية' : 'Preliminary Result'}:{' '}
                      {aiResult?.detection || 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="mt-6 md:mt-0 text-center">
                  <div className="text-4xl font-bold mb-2">
                    {aiResult?.confidence === null || aiResult?.confidence === undefined
                      ? '—'
                      : `${aiResult.confidence}%`}
                  </div>
                  <p className="text-sm text-blue-100">
                    {isDemoMode()
                      ? 'Sample confidence (not model output)'
                      : 'Model Confidence Score'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Data Source Info */}
          {scanData && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="flex items-center">
                <span className="text-green-600 mr-3">📁</span>
                <div>
                  <p className="text-green-700 font-medium">
                    {isDemoMode() ? 'Demo data set' : 'Connected to Data Store'}
                  </p>
                  <p className="text-green-600 text-sm">
                    {isDemoMode() ? (
                      <>
                        Scan ID: {scanData.id} • Uploaded: {formatDate(scanData.date)} • These
                        values come from the sample data in this build, not from a live record
                      </>
                    ) : (
                      <>
                        Showing results for Scan ID: {scanData.id} • Uploaded:{' '}
                        {formatDate(scanData.date)} • These values come from the records saved in
                        this browser
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Report Content */}
          {aiResult && (
            <div
              id="ai-report"
              className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8"
            >
              {/* Main Analysis */}
              <div className="p-8">
                {/* The study itself: image, marked region, study facts */}
                <ImagingPanel
                  scanId={aiResult.scanId}
                  fallbackPatientName={aiResult.patientName}
                  fallbackPatientId={aiResult.patientId}
                  fallbackDate={formatDate(aiResult.scanDate || '')}
                />

                {/* A scan uploaded from a DICOM file shows that file's own image
                    and header, not a sample picture. */}
                {scanData?.dicomMeta && (
                  <div className="mb-8">
                    <DicomStudyCard
                      meta={scanData.dicomMeta}
                      imageSrc={scanData.dicomImage}
                      fileSize={scanData.dicomFileSize}
                      fileName={scanData.fileName}
                    />
                  </div>
                )}

                {/* A scan uploaded as a picture shows the file that was
                    uploaded. The sample study above only covers the demo
                    records, so this keeps the uploaded file on its own record. */}
                {scanData?.dicomImage && !scanData?.dicomMeta && !getDemoStudy(scanData.id) && (
                  <div className="mb-8 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                    <p className="text-sm font-medium text-gray-700 mb-3">Uploaded image</p>
                    <img
                      src={scanData.dicomImage}
                      alt="Uploaded scan"
                      className="w-full max-h-96 object-contain rounded-lg bg-white"
                    />
                    <p className="text-xs text-gray-500 mt-3">
                      The file that was uploaded. No model ran on this published build, so no
                      finding is drawn on it.
                    </p>
                  </div>
                )}

                {/* Summary Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-10">
                  {/* Detection Result */}
                  <div
                    className={`p-6 rounded-xl ${
                      aiResult.detection.includes('No suspicious')
                        ? 'bg-gradient-to-r from-green-50 to-green-100 border border-green-200'
                        : 'bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200'
                    }`}
                  >
                    <div className="flex items-center mb-4">
                      <div
                        className={`w-12 h-12 rounded-lg ${
                          aiResult.detection.includes('No suspicious')
                            ? 'bg-green-500'
                            : 'bg-yellow-500'
                        } flex items-center justify-center mr-4`}
                      >
                        <span className="text-white text-xl">
                          {aiResult.detection.includes('No suspicious') ? '✅' : '⚠️'}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Preliminary Result</h3>
                        <p
                          className={`text-lg font-bold ${
                            aiResult.detection.includes('No suspicious')
                              ? 'text-green-700'
                              : 'text-yellow-700'
                          }`}
                        >
                          {aiResult.detection}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Confidence Score */}
                  <div className="p-6 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center mr-4">
                        <span className="text-white text-xl">🎯</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {isDemoMode() ? 'Sample confidence' : 'Model Confidence'}
                        </h3>
                        <p
                          className={`text-2xl font-bold ${getConfidenceColor(aiResult.confidence)}`}
                        >
                          {aiResult.confidence === null || aiResult.confidence === undefined
                            ? '—'
                            : `${aiResult.confidence}%`}
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-blue-100 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${Number(aiResult.confidence) || 0}%` }}
                      ></div>
                    </div>
                    <p className="mt-2 text-[11px] text-blue-900/70">
                      {isDemoMode()
                        ? 'Sample value from the demo data set. Not model output.'
                        : 'Produced by the detection model for this image.'}
                    </p>
                  </div>

                  {/* Risk Assessment */}
                  <div className="p-6 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 rounded-lg bg-gray-500 flex items-center justify-center mr-4">
                        <span className="text-white text-xl">📈</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Risk Assessment</h3>
                        <div className="flex items-center">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(aiResult.riskLevel)}`}
                          >
                            {aiResult.riskLevel} Risk
                          </span>
                          <span className="ml-2 text-gray-700">
                            Score: {aiResult.riskScore === null ? '—' : `${aiResult.riskScore}/100`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${100 - (Number(aiResult.riskScore) || 0)}%` }}
                      ></div>
                    </div>
                    <p className="mt-2 text-[11px] text-gray-600">
                      {isDemoMode()
                        ? 'Derived from the sample result by utils/riskAssessment.js.'
                        : 'Derived from the model result by utils/riskAssessment.js.'}
                    </p>
                  </div>
                </div>

                {/* Detailed Findings */}
                {aiResult.findings.length > 0 && (
                  <div className="mb-10">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Findings</h3>
                    <div className="space-y-4">
                      {aiResult.findings.map(finding => (
                        <div
                          key={finding.id}
                          className="border border-gray-200 rounded-xl p-6 hover:bg-gray-50"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h4 className="font-bold text-gray-900">{finding.area}</h4>
                              <p className="text-gray-600 mt-2">{finding.finding}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                finding.significance === 'Low'
                                  ? 'bg-green-100 text-green-800'
                                  : finding.significance === 'Medium'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {finding.significance} Significance
                            </span>
                          </div>
                          <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-blue-700 font-medium">
                              Recommendation: {finding.recommendation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Suggested Next Steps</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-bold text-gray-900 mb-4">Follow-up Plan</h4>
                      <div className="space-y-3">
                        {aiResult.recommendations.map((rec, index) => (
                          <div key={index} className="flex items-start">
                            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                              <span className="text-green-600 text-sm">✓</span>
                            </div>
                            <span className="text-gray-700">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-gray-900 mb-4">Next Steps</h4>
                      <div className="space-y-4">
                        <div className="p-4 bg-blue-50 rounded-xl">
                          <h5 className="font-bold text-blue-800 mb-2">Next Screening</h5>
                          <p className="text-blue-700">
                            Recommended:{' '}
                            {aiResult.detection.includes('No suspicious')
                              ? '12 months'
                              : '6 months'}{' '}
                            from now
                          </p>
                        </div>

                        <div className="p-4 bg-green-50 rounded-xl">
                          <h5 className="font-bold text-green-800 mb-2">Self-Check</h5>
                          <p className="text-green-700">Perform a monthly symptom self-check</p>
                          <p className="text-green-600 text-sm mt-1">
                            Keep a note of any changes and discuss them with your doctor
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={generatePDF}
                disabled={generatingPDF || !aiResult}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg disabled:opacity-70 flex items-center"
              >
                {generatingPDF ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <span className="mr-2">📥</span>
                    Download PDF Report
                  </>
                )}
              </button>

              <button
                onClick={() => navigate(`/report?scan=${aiResult?.scanId ?? scanData?.id ?? ''}`)}
                disabled={!aiResult?.scanId && !scanData?.id}
                className="px-6 py-3 border-2 border-indigo-500 text-indigo-600 rounded-lg font-medium hover:bg-indigo-50 flex items-center disabled:opacity-60"
              >
                <span className="mr-2">📄</span>
                {isArabic ? 'التقرير المنظّم' : 'Structured report'}
              </button>

              <button
                onClick={() => navigate('/messages')}
                className="px-6 py-3 border-2 border-blue-500 text-blue-500 rounded-lg font-medium hover:bg-blue-50 flex items-center"
              >
                <span className="mr-2">💬</span>
                Contact Doctor
              </button>

              <button
                onClick={() => navigate(`/${userRole}-dashboard`)}
                className="px-6 py-3 border-2 border-green-500 text-green-500 rounded-lg font-medium hover:bg-green-50 flex items-center"
              >
                <span className="mr-2">📊</span>
                Back to Dashboard
              </button>
            </div>

            <div className="text-sm text-gray-500 mt-4 sm:mt-0">
              <p>
                Report generated:{' '}
                {formatDateTime(aiResult?.analysisDate || new Date().toISOString())}
              </p>
              <p className="text-xs">
                {isArabic
                  ? 'نموذج بحثي • بيانات تجريبية • مش نتيجة طبية'
                  : 'Research prototype • Sample data • Not a clinical result'}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* The paper report captured for the PDF: never shown on screen. */}
      <div
        id="pdf-report"
        aria-hidden="true"
        dir={isArabic ? 'rtl' : 'ltr'}
        style={{
          position: 'fixed',
          top: 0,
          left: '-10000px',
          width: '794px',
          background: '#ffffff',
          color: '#111827',
          fontFamily: 'Arial, Helvetica, sans-serif',
        }}
      >
        <div style={{ padding: '28px 32px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              borderBottom: '2px solid #1d4ed8',
              paddingBottom: '8px',
              marginBottom: '14px',
            }}
          >
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#1d4ed8' }}>NOURA AI</span>
            <span style={{ fontSize: '12px', color: '#4b5563' }}>
              {isArabic ? 'عرض للواجهة — تقرير تجريبي' : 'Interface demo — sample report'}
            </span>
          </div>

          {/* The notice, first thing on the page */}
          <div
            style={{
              border: '1px solid #fcd34d',
              background: '#fffbeb',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '16px',
            }}
          >
            <div
              style={{ fontSize: '13px', fontWeight: 700, color: '#78350f', marginBottom: '4px' }}
            >
              {pdfNotice.title}
            </div>
            <div style={{ fontSize: '11px', color: '#92400e', lineHeight: 1.5 }}>
              {pdfNotice.body}
            </div>
          </div>

          {/* Study facts */}
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
            {isArabic ? 'بيانات الفحص' : 'Study'}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <tbody>
              {pdfRows.map(row => (
                <tr key={row[0]}>
                  <td
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      padding: '4px 0',
                      color: '#6b7280',
                      width: '38%',
                    }}
                  >
                    {row[0]}
                  </td>
                  <td
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      padding: '4px 0',
                      fontWeight: 600,
                    }}
                  >
                    {row[1]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Image with the marked region */}
          {pdfStudy && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                {isArabic ? 'صورة الفحص والمنطقة المحددة' : 'Study image and the marked region'}
              </div>
              <div style={{ position: 'relative', width: '360px' }}>
                <img
                  src={`${process.env.PUBLIC_URL}${pdfStudy.image}`}
                  alt=""
                  style={{ width: '360px', display: 'block', borderRadius: '6px' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: `${pdfStudy.roi.x}%`,
                    top: `${pdfStudy.roi.y}%`,
                    width: `${pdfStudy.roi.w}%`,
                    height: `${pdfStudy.roi.h}%`,
                    border: '2px solid #fbbf24',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: `${pdfStudy.roi.x}%`,
                    top: `${pdfStudy.roi.y}%`,
                    transform: 'translateY(-100%)',
                    background: '#fbbf24',
                    color: '#451a03',
                    fontSize: '9px',
                    fontWeight: 700,
                    padding: '1px 4px',
                  }}
                >
                  {isArabic ? 'المنطقة اللي حددها الموديل' : 'Region marked by the model'}
                </span>
              </div>
              <div style={{ fontSize: '9px', color: '#6b7280', marginTop: '4px' }}>
                {isArabic ? pdfStudy.imageNoteAr : pdfStudy.imageNote}
              </div>
            </div>
          )}

          {/* Sample values with their source */}
          {pdfStudy && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                {isArabic ? 'القيم التجريبية في التقرير' : 'Sample values in this report'}
              </div>
              <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '6px' }}>
                {isArabic
                  ? 'مقروءة من ملف البيانات التجريبية. مش مخرجات موديل.'
                  : 'Read from the demo data set. Not model output.'}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                <thead>
                  <tr style={{ color: '#6b7280', textAlign: 'start' }}>
                    <th style={{ textAlign: 'start', padding: '3px 6px 3px 0' }}>
                      {isArabic ? 'إيه هي' : 'What it is'}
                    </th>
                    <th style={{ textAlign: 'start', padding: '3px 6px 3px 0' }}>
                      {isArabic ? 'القيمة' : 'Value'}
                    </th>
                    <th style={{ textAlign: 'start', padding: '3px 0' }}>
                      {isArabic ? 'إيه اللي أنتجها' : 'What produced it'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pdfStudy.sampleValues.map(row => (
                    <tr key={row.what} style={{ borderTop: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '3px 6px 3px 0' }}>
                        {isArabic ? row.whatAr : row.what}
                      </td>
                      <td style={{ padding: '3px 6px 3px 0', fontWeight: 700 }}>{row.value}</td>
                      <td style={{ padding: '3px 0', color: '#6b7280' }}>
                        {isArabic ? row.sourceAr : row.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div
            style={{
              marginTop: '18px',
              borderTop: '1px solid #e5e7eb',
              paddingTop: '8px',
              fontSize: '9px',
              color: '#6b7280',
            }}
          >
            {isArabic
              ? 'ده ملف بيانات تجريبية من نموذج بحثي (مشروع تخرج)، ومش نتيجة طبية ولا تشخيص ولا جهاز طبي.'
              : 'This is a sample data set from a research prototype (a graduation project). It is not a clinical result, not a diagnosis, and not a medical device.'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
