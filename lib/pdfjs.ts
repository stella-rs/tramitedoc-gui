import { pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// pdf.js worker, bundled as an asset; import this module only from client-only code (next/dynamic ssr: false)
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

// <Document options>: errors only, no recovery warnings ("Indexing all PDF objects"...) for damaged PDFs.
// Module constant on purpose: a new options object makes react-pdf reload the document
export const PDF_OPTIONS = { verbosity: pdfjs.VerbosityLevel.ERRORS };
