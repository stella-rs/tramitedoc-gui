import { pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// pdf.js worker, bundled as an asset; import this module only from client-only code (next/dynamic ssr: false)
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

// <Document options>: errors only; a module constant because a new object makes react-pdf reload the document
export const PDF_OPTIONS = { verbosity: pdfjs.VerbosityLevel.ERRORS };
