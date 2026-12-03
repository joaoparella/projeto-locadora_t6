import { diskStorage } from 'multer';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

export const UPLOAD_DIR = path.resolve('./upload');

const multerConfig = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      cb(null, UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
      const parsed = path.parse(file.originalname);
      const safeName = parsed.name.replace(/\s+/g, '');
      const fileName = `${uuidv4()}_id_${safeName}${parsed.ext}`;
      cb(null, fileName);
    },
  }),
};

export default multerConfig;
