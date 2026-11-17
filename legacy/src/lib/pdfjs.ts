import { pdfjs } from "react-pdf";

// `?url` import: `new URL("pdfjs-dist/...", import.meta.url)` only rewrites relative specifiers and broke loading.
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
