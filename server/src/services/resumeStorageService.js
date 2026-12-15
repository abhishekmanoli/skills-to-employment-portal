const fs = require('fs');
const path = require('path');
const os = require('os');
const { Readable } = require('stream');
const { put, get, del } = require('@vercel/blob');
const { HttpError } = require('../utils/http');

const MAX_RESUME_BYTES = 2 * 1024 * 1024;
const PDF_MAGIC = Buffer.from('%PDF-');

function hasVercelBlobConfig() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID));
}

function getBlobAccess() {
  return process.env.BLOB_ACCESS === 'public' ? 'public' : 'private';
}

function getLocalUploadDir() {
  if (process.env.UPLOAD_DIR) return process.env.UPLOAD_DIR;
  if (process.env.VERCEL) return path.join(os.tmpdir(), 'skillbridge-uploads');
  return path.join(__dirname, '..', '..', 'uploads');
}

function isValidPdfBuffer(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= PDF_MAGIC.length && buffer.length <= MAX_RESUME_BYTES && buffer.subarray(0, 5).equals(PDF_MAGIC);
}

/**
 * Uploads a validated PDF buffer to Vercel Blob (when configured) or local
 * filesystem fallback for non-Vercel local development and tests.
 */
async function uploadResumeFile({ userId, buffer }) {
  if (!isValidPdfBuffer(buffer)) {
    throw new HttpError(400, 'Upload a valid PDF file under 2 MB.');
  }

  const filename = `resume_${String(userId)}_${Date.now()}.pdf`;

  if (hasVercelBlobConfig()) {
    const blob = await put(`resumes/${filename}`, buffer, {
      access: getBlobAccess(),
      contentType: 'application/pdf',
      addRandomSuffix: true,
    });
    return { url: blob.url, storage: 'vercel-blob' };
  }

  const dir = getLocalUploadDir();
  fs.mkdirSync(dir, { recursive: true });
  await fs.promises.writeFile(path.join(dir, filename), buffer);
  return { url: `/uploads/${filename}`, storage: 'local' };
}

/**
 * Resolves a readable stream for an authenticated resume request.
 * Enforces basename sanitization on local paths and uses @vercel/blob `get` for Blob URLs.
 */
async function openResumeStream(resumeUrl) {
  if (!resumeUrl || typeof resumeUrl !== 'string') {
    throw new HttpError(404, 'No resume has been uploaded yet.');
  }

  if (/^https?:\/\//i.test(resumeUrl)) {
    if (!hasVercelBlobConfig()) {
      throw new HttpError(503, 'Blob storage is not configured to retrieve this resume.');
    }
    const result = await get(resumeUrl, { access: getBlobAccess() });
    if (!result || result.statusCode !== 200 || !result.stream) {
      throw new HttpError(404, 'Stored resume could not be found.');
    }
    return {
      stream: Readable.fromWeb(result.stream),
      contentType: result.blob?.contentType || 'application/pdf',
      size: result.blob?.size,
    };
  }

  const safeName = path.basename(resumeUrl);
  const fullPath = path.join(getLocalUploadDir(), safeName);
  if (!fs.existsSync(fullPath)) {
    throw new HttpError(404, 'Resume file not found.');
  }
  const stat = await fs.promises.stat(fullPath);
  return {
    stream: fs.createReadStream(fullPath),
    contentType: 'application/pdf',
    size: stat.size,
  };
}

/** Best-effort cleanup of a previous resume when replaced. */
async function deleteResumeFile(resumeUrl) {
  if (!resumeUrl || typeof resumeUrl !== 'string') return;
  try {
    if (/^https?:\/\//i.test(resumeUrl) && hasVercelBlobConfig()) {
      await del(resumeUrl);
    } else if (resumeUrl.startsWith('/uploads/')) {
      const safeName = path.basename(resumeUrl);
      const fullPath = path.join(getLocalUploadDir(), safeName);
      if (fs.existsSync(fullPath)) await fs.promises.unlink(fullPath);
    }
  } catch {
    // Non-fatal cleanup failure
  }
}

module.exports = {
  MAX_RESUME_BYTES,
  isValidPdfBuffer,
  uploadResumeFile,
  openResumeStream,
  deleteResumeFile,
  hasVercelBlobConfig,
};
