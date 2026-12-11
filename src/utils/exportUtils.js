import { toPng } from 'html-to-image';

export async function exportElementToPng(element, filename = 'flipzine-page.png') {
  if (!element) throw new Error('未找到可导出的书页区域');
  const dataUrl = await toPng(element, {
    pixelRatio: 2.5,
    cacheBust: true,
    backgroundColor: '#ffffff'
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
