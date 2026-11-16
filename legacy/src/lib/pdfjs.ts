import { pdfjs } from "react-pdf";

// The `?url` suffix is Vite's explicit "give me the bundled asset URL"
// import — `new URL("pdfjs-dist/...", import.meta.url)` looks similar but
// only rewrites relative (`./`) specifiers, so it silently resolved to a
// nonexistent path here and made every PDF fail to load.
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
