/**
 * Reads a DICOM file in the browser.
 *
 * It opens a real scanner file without a server and without a dependency: the
 * header tags a reader needs (patient, modality, study date, series, size, bit
 * depth, window) and the pixel data itself, which it renders to a PNG the page
 * can show.
 *
 * Supported: uncompressed pixel data, Explicit VR Little Endian, Implicit VR
 * Little Endian and Explicit VR Big Endian. A compressed transfer syntax (JPEG,
 * JPEG-LS, JPEG 2000, RLE, Deflated) is recognised and refused with a message
 * that names it, so a file this build cannot decode is never shown as a blank
 * image and passed off as a read.
 *
 * A multi-frame file shows its first frame, and the panel says so.
 */

export class DicomReadError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DicomReadError';
  }
}

const DICOM_MAGIC = 'DICM';

const TRANSFER_SYNTAXES = {
  '1.2.840.10008.1.2': {
    name: 'Implicit VR Little Endian',
    explicit: false,
    bigEndian: false,
    compressed: false,
  },
  '1.2.840.10008.1.2.1': {
    name: 'Explicit VR Little Endian',
    explicit: true,
    bigEndian: false,
    compressed: false,
  },
  '1.2.840.10008.1.2.2': {
    name: 'Explicit VR Big Endian',
    explicit: true,
    bigEndian: true,
    compressed: false,
  },
  '1.2.840.10008.1.2.1.99': {
    name: 'Deflated Explicit VR Little Endian',
    compressed: true,
  },
  '1.2.840.10008.1.2.5': { name: 'RLE', compressed: true },
  '1.2.840.10008.1.2.4.50': { name: 'JPEG Baseline', compressed: true },
  '1.2.840.10008.1.2.4.51': { name: 'JPEG Extended', compressed: true },
  '1.2.840.10008.1.2.4.57': { name: 'JPEG Lossless', compressed: true },
  '1.2.840.10008.1.2.4.70': { name: 'JPEG Lossless SV1', compressed: true },
  '1.2.840.10008.1.2.4.80': { name: 'JPEG-LS Lossless', compressed: true },
  '1.2.840.10008.1.2.4.81': { name: 'JPEG-LS Near-lossless', compressed: true },
  '1.2.840.10008.1.2.4.90': { name: 'JPEG 2000 Lossless', compressed: true },
  '1.2.840.10008.1.2.4.91': { name: 'JPEG 2000', compressed: true },
};

// VRs whose explicit form carries a 4-byte length (with 2 reserved bytes).
const LONG_LENGTH_VRS = new Set([
  'OB',
  'OD',
  'OF',
  'OL',
  'OV',
  'OW',
  'SQ',
  'SV',
  'UC',
  'UN',
  'UR',
  'UT',
  'UV',
]);

const TEXT_VRS = new Set([
  'AE',
  'AS',
  'CS',
  'DA',
  'DS',
  'DT',
  'IS',
  'LO',
  'LT',
  'PN',
  'SH',
  'ST',
  'TM',
  'UC',
  'UI',
  'UR',
  'UT',
]);

// The tags this reader uses, with the VR each one carries. An implicit VR file
// does not store the VR, so the dictionary supplies it; unknown tags are
// skipped as bytes, which is all a skip needs.
const DICTIONARY = {
  '00020010': 'UI',
  '00080020': 'DA',
  '00080030': 'TM',
  '00080050': 'SH',
  '00080060': 'CS',
  '00080070': 'LO',
  '00080080': 'LO',
  '00081030': 'LO',
  '0008103E': 'LO',
  '00100010': 'PN',
  '00100020': 'LO',
  '00100030': 'DA',
  '00100040': 'CS',
  '00180015': 'CS',
  '00180050': 'DS',
  '00181020': 'LO',
  '0020000D': 'UI',
  '0020000E': 'UI',
  '00200010': 'SH',
  '00200011': 'IS',
  '00200013': 'IS',
  '00280002': 'US',
  '00280004': 'CS',
  '00280006': 'US',
  '00280008': 'IS',
  '00280010': 'US',
  '00280011': 'US',
  '00280100': 'US',
  '00280101': 'US',
  '00280102': 'US',
  '00280103': 'US',
  '00281050': 'DS',
  '00281051': 'DS',
  '00281052': 'DS',
  '00281053': 'DS',
  '7FE00010': 'OW',
};

// ITU-R BT.601 conversion, the one DICOM specifies for YBR pixel data.
const ybrToRgb = (y, cb, cr) => {
  const blue = cb - 128;
  const red = cr - 128;
  return [
    Math.max(0, Math.min(255, y + 1.402 * red)),
    Math.max(0, Math.min(255, y - 0.344136 * blue - 0.714136 * red)),
    Math.max(0, Math.min(255, y + 1.772 * blue)),
  ];
};

const tagKey = (group, element) =>
  group.toString(16).padStart(4, '0').toUpperCase() +
  element.toString(16).padStart(4, '0').toUpperCase();

const readAscii = (view, offset, length) => {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    const byte = view.getUint8(offset + i);
    if (byte === 0) break;
    out += String.fromCharCode(byte);
  }
  return out;
};

const cleanText = value =>
  String(value || '')
    .replace(/\0/g, '')
    .replace(/\s+$/, '')
    .trim();

const readHeader = (view, offset, end, littleEndian, explicitVR) => {
  if (offset + 8 > end) return null;
  const group = view.getUint16(offset, littleEndian);
  const element = view.getUint16(offset + 2, littleEndian);
  let vr = null;
  let length;
  let nextOffset;

  if (explicitVR) {
    vr = String.fromCharCode(view.getUint8(offset + 4), view.getUint8(offset + 5));
    if (LONG_LENGTH_VRS.has(vr)) {
      if (offset + 12 > end) return null;
      length = view.getUint32(offset + 8, littleEndian);
      nextOffset = offset + 12;
    } else {
      length = view.getUint16(offset + 6, littleEndian);
      nextOffset = offset + 8;
    }
  } else {
    length = view.getUint32(offset + 4, littleEndian);
    nextOffset = offset + 8;
    vr = DICTIONARY[tagKey(group, element)] || 'UN';
  }

  return { group, element, tag: tagKey(group, element), vr, length, nextOffset };
};

const skipUndefinedLength = (view, offset, end, littleEndian, explicitVR) => {
  let depth = 0;
  let cursor = offset;
  while (cursor + 8 <= end) {
    const group = view.getUint16(cursor, littleEndian);
    const element = view.getUint16(cursor + 2, littleEndian);
    const length = view.getUint32(cursor + 4, littleEndian);
    cursor += 8;

    if (group === 0xfffe) {
      if (element === 0xe00d || element === 0xe0dd) {
        if (depth === 0) return cursor;
        depth -= 1;
      } else if (length === 0xffffffff) {
        depth += 1;
      } else {
        cursor += length;
      }
      continue;
    }

    const header = readHeader(view, cursor - 8, end, littleEndian, explicitVR);
    if (!header) return end;
    cursor = header.nextOffset;
    if (header.length === 0xffffffff) {
      depth += 1;
    } else {
      cursor += header.length;
    }
  }
  return end;
};

const readValue = (view, offset, length, vr, littleEndian) => {
  if (TEXT_VRS.has(vr)) return cleanText(readAscii(view, offset, length));
  if (vr === 'US') return length >= 2 ? view.getUint16(offset, littleEndian) : null;
  if (vr === 'SS') return length >= 2 ? view.getInt16(offset, littleEndian) : null;
  if (vr === 'UL') return length >= 4 ? view.getUint32(offset, littleEndian) : null;
  if (vr === 'SL') return length >= 4 ? view.getInt32(offset, littleEndian) : null;
  return null;
};

const firstNumber = value => {
  if (value === null || value === undefined || value === '') return null;
  const parts = String(value).split('\\');
  const number = Number(parts[0]);
  return Number.isFinite(number) ? number : null;
};

/**
 * Parse a DICOM file into its header tags and pixel data.
 * Throws DicomReadError with a message meant for the person looking at the file.
 */
export const parseDicom = arrayBuffer => {
  if (!arrayBuffer || !arrayBuffer.byteLength) {
    throw new DicomReadError('The file is empty.');
  }

  const view = new DataView(arrayBuffer);
  const end = arrayBuffer.byteLength;
  let offset = 0;
  let hasPreamble = false;

  if (end > 132 && readAscii(view, 128, 4) === DICOM_MAGIC) {
    hasPreamble = true;
    offset = 132;
  }

  // File meta information is always Explicit VR Little Endian.
  let transferSyntaxUid = null;
  while (offset + 8 <= end) {
    const header = readHeader(view, offset, end, true, true);
    if (!header || header.group !== 0x0002) break;
    if (header.length === 0xffffffff) {
      offset = skipUndefinedLength(view, header.nextOffset, end, true, true);
      continue;
    }
    if (header.tag === '00020010') {
      transferSyntaxUid = readValue(view, header.nextOffset, header.length, 'UI', true);
    }
    offset = header.nextOffset + header.length;
  }

  if (!hasPreamble && !transferSyntaxUid) {
    throw new DicomReadError(
      'This does not look like a DICOM file: it has no DICM marker and no file meta information.'
    );
  }

  const syntax = TRANSFER_SYNTAXES[transferSyntaxUid] || {
    name: transferSyntaxUid || 'Unknown transfer syntax',
    explicit: true,
    bigEndian: false,
    compressed: false,
  };

  if (syntax.compressed) {
    throw new DicomReadError(
      `This file stores its pixels with ${syntax.name} compression. This demo reads uncompressed DICOM only, so it cannot decode this file. Export it uncompressed from the scanner or PACS first.`
    );
  }

  const littleEndian = !syntax.bigEndian;
  const explicitVR = syntax.explicit;

  const tags = {};
  let pixelOffset = null;
  let pixelLength = 0;
  let encapsulated = false;

  while (offset + 8 <= end) {
    const header = readHeader(view, offset, end, littleEndian, explicitVR);
    if (!header) break;

    if (header.tag === '7FE00010') {
      if (header.length === 0xffffffff) {
        encapsulated = true;
        break;
      }
      pixelOffset = header.nextOffset;
      pixelLength = header.length;
      break;
    }

    if (header.length === 0xffffffff) {
      offset = skipUndefinedLength(view, header.nextOffset, end, littleEndian, explicitVR);
      continue;
    }

    if (DICTIONARY[header.tag]) {
      tags[header.tag] = readValue(view, header.nextOffset, header.length, header.vr, littleEndian);
    }
    offset = header.nextOffset + header.length;
  }

  if (encapsulated) {
    throw new DicomReadError(
      'This file stores its pixels in encapsulated fragments (compressed). This demo reads uncompressed DICOM only.'
    );
  }

  if (pixelOffset === null) {
    throw new DicomReadError('This file has no pixel data, so there is no image to show.');
  }

  const rows = Number(tags['00280010']) || 0;
  const columns = Number(tags['00280011']) || 0;
  const samplesPerPixel = Number(tags['00280002']) || 1;
  const bitsAllocated = Number(tags['00280100']) || 0;
  const bitsStored = Number(tags['00280101']) || bitsAllocated;
  const pixelRepresentation = Number(tags['00280103']) || 0;
  const photometric = cleanText(tags['00280004']) || 'MONOCHROME2';
  const numberOfFrames = firstNumber(tags['00280008']) || 1;
  const planarConfiguration = Number(tags['00280006']) || 0;

  if (!rows || !columns) {
    throw new DicomReadError('This file does not declare an image size (Rows / Columns).');
  }
  if (![8, 16, 32].includes(bitsAllocated)) {
    throw new DicomReadError(
      `This file stores ${bitsAllocated || 'an unknown number of'} bits per pixel, which this reader does not decode.`
    );
  }

  if (photometric === 'PALETTE COLOR') {
    throw new DicomReadError(
      'This file stores colour through a palette (PALETTE COLOR), which this reader does not map.'
    );
  }

  // YBR_FULL_422 shares one colour pair between two pixels, so it carries two
  // bytes per pixel rather than three.
  const packed = photometric === 'YBR_FULL_422';
  const bytesPerSample = bitsAllocated / 8;
  const frameSamples = rows * columns * samplesPerPixel;
  const frameBytes = packed ? rows * columns * 2 : frameSamples * bytesPerSample;
  const available = Math.min(pixelLength, end - pixelOffset);

  if (available < frameBytes) {
    throw new DicomReadError(
      'The pixel data in this file is shorter than the image size it declares, so the file is incomplete.'
    );
  }

  const samples = new Float32Array(frameSamples);

  if (packed) {
    for (let i = 0; i < rows * columns; i += 2) {
      const at = pixelOffset + i * 2;
      const first = ybrToRgb(view.getUint8(at), view.getUint8(at + 1), view.getUint8(at + 3));
      samples[i * 3] = first[0];
      samples[i * 3 + 1] = first[1];
      samples[i * 3 + 2] = first[2];
      if (i + 1 < rows * columns) {
        const second = ybrToRgb(
          view.getUint8(at + 2),
          view.getUint8(at + 1),
          view.getUint8(at + 3)
        );
        samples[(i + 1) * 3] = second[0];
        samples[(i + 1) * 3 + 1] = second[1];
        samples[(i + 1) * 3 + 2] = second[2];
      }
    }
  } else {
    for (let i = 0; i < frameSamples; i += 1) {
      const at = pixelOffset + i * bytesPerSample;
      if (bitsAllocated === 8) {
        samples[i] = pixelRepresentation === 1 ? view.getInt8(at) : view.getUint8(at);
      } else if (bitsAllocated === 16) {
        samples[i] =
          pixelRepresentation === 1
            ? view.getInt16(at, littleEndian)
            : view.getUint16(at, littleEndian);
      } else {
        samples[i] =
          pixelRepresentation === 1
            ? view.getInt32(at, littleEndian)
            : view.getUint32(at, littleEndian);
      }
    }
    if (photometric === 'YBR_FULL') {
      for (let i = 0; i < frameSamples; i += 3) {
        const rgb = ybrToRgb(samples[i], samples[i + 1], samples[i + 2]);
        samples[i] = rgb[0];
        samples[i + 1] = rgb[1];
        samples[i + 2] = rgb[2];
      }
    }
  }

  const rescaleSlope = firstNumber(tags['00281053']);
  const rescaleIntercept = firstNumber(tags['00281052']);
  const declaredCenter = firstNumber(tags['00281050']);
  const declaredWidth = firstNumber(tags['00281051']);

  const pixel = {
    rows,
    columns,
    samplesPerPixel,
    bitsAllocated,
    bitsStored,
    photometric,
    planarConfiguration,
    numberOfFrames,
    samples,
    rescaleSlope: rescaleSlope === null ? 1 : rescaleSlope,
    rescaleIntercept: rescaleIntercept === null ? 0 : rescaleIntercept,
  };

  const range = computeRange(pixel);
  const center = declaredCenter === null ? range.center : declaredCenter;
  const width = declaredWidth === null || declaredWidth <= 0 ? range.width : declaredWidth;

  return {
    meta: {
      patientName: cleanText(tags['00100010']).replace(/\^/g, ' ').trim(),
      patientId: cleanText(tags['00100020']),
      patientSex: cleanText(tags['00100040']),
      modality: cleanText(tags['00080060']),
      studyDate: formatDicomDate(cleanText(tags['00080020'])),
      studyTime: formatDicomTime(cleanText(tags['00080030'])),
      studyDescription: cleanText(tags['00081030']),
      seriesDescription: cleanText(tags['0008103E']),
      bodyPart: cleanText(tags['00180015']),
      manufacturer: cleanText(tags['00080070']),
      institution: cleanText(tags['00080080']),
      accession: cleanText(tags['00080050']),
      studyInstanceUid: cleanText(tags['0020000D']),
      seriesInstanceUid: cleanText(tags['0020000E']),
      seriesNumber: cleanText(tags['00200011']),
      instanceNumber: cleanText(tags['00200013']),
      sliceThickness: cleanText(tags['00180050']),
      rows,
      columns,
      samplesPerPixel,
      bitsAllocated,
      bitsStored,
      photometric,
      numberOfFrames,
      transferSyntax: syntax.name,
      transferSyntaxUid: transferSyntaxUid || '',
      windowCenter: declaredCenter,
      windowWidth: declaredWidth,
      rescaleSlope: rescaleSlope === null ? 1 : rescaleSlope,
      rescaleIntercept: rescaleIntercept === null ? 0 : rescaleIntercept,
    },
    pixel,
    window: { center, width },
  };
};

// DICOM dates are YYYYMMDD and times HHMMSS. A value that does not follow the
// standard is shown exactly as the file stores it, not reshaped into a wrong date.
const formatDicomDate = value => {
  if (!value) return '';
  if (!/^\d{8}$/.test(value)) return value;
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
};

const formatDicomTime = value => {
  if (!value) return '';
  if (!/^\d{4}(\d{2}(\.\d+)?)?$/.test(value)) return value;
  const hours = value.slice(0, 2);
  const minutes = value.slice(2, 4);
  const seconds = value.length >= 6 ? value.slice(4, 6) : '00';
  return `${hours}:${minutes}:${seconds}`;
};

/** The window a reader would start from when the file declares none. */
export const computeRange = pixel => {
  const { samples, samplesPerPixel, photometric, rescaleSlope, rescaleIntercept } = pixel;
  if (samplesPerPixel >= 3) return { center: 128, width: 256, min: 0, max: 255 };

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < samples.length; i += 1) {
    const value = samples[i] * rescaleSlope + rescaleIntercept;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max))
    return { center: 128, width: 256, min: 0, max: 255 };
  if (max === min) return { center: min, width: 1, min, max };
  return { center: (min + max) / 2, width: max - min, min, max };
};

/**
 * Turn the pixel data into RGBA the page can draw: rescale to Hounsfield-style
 * units, apply the window, and invert MONOCHROME1 the way a film would be.
 */
export const buildImageData = (pixel, { center, width, invert } = {}) => {
  const { rows, columns, samplesPerPixel, samples, photometric, rescaleSlope, rescaleIntercept } =
    pixel;

  const data = new Uint8ClampedArray(rows * columns * 4);
  const isMonochrome1 = photometric === 'MONOCHROME1';
  const shouldInvert = invert === undefined ? isMonochrome1 : invert;

  if (samplesPerPixel >= 3) {
    for (let i = 0; i < rows * columns; i += 1) {
      const at = i * samplesPerPixel;
      data[i * 4] = samples[at];
      data[i * 4 + 1] = samples[at + 1];
      data[i * 4 + 2] = samples[at + 2];
      data[i * 4 + 3] = 255;
    }
    return { data, rows, columns };
  }

  const windowWidth = width > 0 ? width : 1;
  const low = center - windowWidth / 2;
  const scale = 255 / windowWidth;

  for (let i = 0; i < rows * columns; i += 1) {
    const value = samples[i] * rescaleSlope + rescaleIntercept;
    let grey = (value - low) * scale;
    if (grey < 0) grey = 0;
    else if (grey > 255) grey = 255;
    const level = shouldInvert ? 255 - grey : grey;
    data[i * 4] = level;
    data[i * 4 + 1] = level;
    data[i * 4 + 2] = level;
    data[i * 4 + 3] = 255;
  }

  return { data, rows, columns };
};

/** Draw the image on a canvas and hand back a PNG data URL. */
export const imageDataToUrl = ({ data, rows, columns }) => {
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d');
  const imageData = context.createImageData(columns, rows);
  imageData.data.set(data);
  context.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

export const isDicomFile = file => {
  if (!file) return false;
  const name = String(file.name || '').toLowerCase();
  return (
    name.endsWith('.dcm') ||
    name.endsWith('.dicom') ||
    name.endsWith('.ima') ||
    file.type === 'application/dicom'
  );
};

/**
 * Read a File from an <input type="file"> or a drop event.
 * Returns the header facts, the window the panel starts from, and the image.
 */
export const readDicomFile = async file => {
  const buffer = await file.arrayBuffer();
  const parsed = parseDicom(buffer);
  const imageDataUrl = imageDataToUrl(
    buildImageData(parsed.pixel, {
      center: parsed.window.center,
      width: parsed.window.width,
    })
  );

  return {
    ...parsed,
    imageDataUrl,
    fileName: file.name,
    fileSize: file.size,
  };
};

/** Re-render an already parsed study at a new window, for the window sliders. */
export const renderWindow = (pixel, center, width, invert) =>
  imageDataToUrl(buildImageData(pixel, { center, width, invert }));
