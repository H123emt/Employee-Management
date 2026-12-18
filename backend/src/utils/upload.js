import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'src', 'uploads');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const createStorage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const target = path.join(UPLOAD_ROOT, subfolder);
      ensureDir(target);
      cb(null, target);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, unique);
    },
  });

const imageFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
  }
  cb(null, true);
};

const docFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
  ];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Only PDF, DOC, DOCX, JPEG, and PNG files are allowed'), false);
  }
  cb(null, true);
};

export const uploadPhoto = multer({
  storage: createStorage('photos'),
  fileFilter: imageFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

export const uploadDocument = multer({
  storage: createStorage('documents'),
  fileFilter: docFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadResume = multer({
  storage: createStorage('resumes'),
  fileFilter: docFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
