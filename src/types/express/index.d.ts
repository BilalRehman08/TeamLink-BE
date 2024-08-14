import { Compression } from 'compression';

declare global {
   namespace Express {
      interface Request {
         compress?: Compression;
      }
   }
}