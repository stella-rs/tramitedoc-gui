// docx-preview drops the alignment of images that float over the page and leaves them where their paragraph is. A big
// one in the header or footer without its own offset is a watermark: centre it on its page, behind the text
const centreWatermarks = (view: HTMLElement): void => {
  view.querySelectorAll<HTMLElement>('section').forEach((page) => {
    const pageWidth = parseFloat(page.style.width);
    page.querySelectorAll<HTMLImageElement>('header img, footer img').forEach((img) => {
      const box = img.parentElement;
      // Offsets written in the file come in pt; 0px is the library's default
      const floating = box?.style.width === '0px' && box.style.height === '0px' && box.style.left === '0px' && box.style.top === '0px';
      if (!floating || !(parseFloat(img.style.width) >= pageWidth / 2)) return;
      Object.assign(page.style, { position: 'relative', isolation: 'isolate' });
      Object.assign(img.style, { position: 'absolute', left: '50%', top: `calc(${page.style.minHeight || '100%'} / 2)`, translate: '-50% -50%', maxWidth: 'none', zIndex: '-1' });
      page.prepend(img);
    });
  });
};

const PX_PER_PT = 96 / 72;

// Leaves only the first page, scaled down to `width` px
const shrinkToThumbnail = (view: HTMLElement, width: number): void => {
  const [first, ...rest] = view.querySelectorAll<HTMLElement>('section');
  rest.forEach((page) => page.remove());
  const pageWidth = parseFloat(first?.style.width ?? '') * PX_PER_PT;
  if (pageWidth > 0) Object.assign(view.style, { width: `${pageWidth}px`, transform: `scale(${width / pageWidth})`, transformOrigin: '0 0' });
};

// Draws a .docx as HTML pages, in the browser only: the file goes to no other service. Meant for a shadow root, so
// its styles and the console's don't touch each other. Files may come from outside: no embedded HTML, no live links.
// With `thumbWidth`, just the first page at that width
export const renderDocx = async (bytes: Uint8Array, thumbWidth?: number): Promise<HTMLElement> => {
  // Loaded on demand: only the preview needs it
  const { renderAsync } = await import('docx-preview');
  const view = document.createElement('div');
  const styles = document.createElement('div');
  const body = document.createElement('div');
  view.append(styles, body);
  await renderAsync(new Blob([bytes as BlobPart]), body, styles, { renderAltChunks: false, useBase64URL: true, inWrapper: !thumbWidth });
  centreWatermarks(view);
  view.querySelectorAll('a[href]').forEach((a) => a.removeAttribute('href'));
  if (thumbWidth) shrinkToThumbnail(view, thumbWidth);
  return view;
};
