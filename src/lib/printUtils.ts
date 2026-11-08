export function printHtml(htmlContent: string, title: string) {
  let bodyContent = htmlContent;
  let styleContent = '';
  
  const styleMatch = htmlContent.match(/<style>([\s\S]*?)<\/style>/i);
  if (styleMatch) {
    styleContent = styleMatch[1];
  }
  
  const bodyMatch = htmlContent.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    bodyContent = bodyMatch[1];
  }

  const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map((el) => el.outerHTML)
    .join('\n');

  const fullHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <base href="${window.location.origin}/">
        <title>${title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${styles}
        <style>
          * {
            box-sizing: border-box !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page { 
            margin: 0 !important;
            size: 80mm auto !important;
          }
          html, body { 
            background: #ffffff !important; 
            color: #000000 !important;
            margin: 0 !important; 
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-width: 100% !important;
            font-family: Arial, Helvetica, sans-serif !important;
            display: block !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @media print {
            @page {
              margin: 0 !important;
              size: auto !important;
            }
            html, body {
              width: 100% !important;
              max-width: 100% !important;
              min-width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              color: #000000 !important;
              background: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              height: auto !important;
              overflow: visible !important;
            }
            .receipt-page { 
              width: 100% !important;
              min-width: 100% !important;
              max-width: 100% !important;
              padding: 0 !important;
              margin: 0 !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              -webkit-column-break-inside: avoid !important;
              page-break-after: always !important;
              break-after: page !important;
              box-sizing: border-box !important;
              overflow: visible !important;
            }
            .receipt-page:last-child,
            .receipt-page.receipt-page-last { 
              page-break-after: avoid !important;
              break-after: avoid !important;
            }
            .receipt-page + .receipt-page {
              padding-top: 1mm !important;
            }
            .receipt-content-wrapper { 
              width: 100% !important;
              min-width: 100% !important;
              max-width: 100% !important;
              margin: 0 auto !important;
              padding: 1.5mm 2mm 0 2mm !important;
              box-sizing: border-box !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              -webkit-column-break-inside: avoid !important;
              overflow: visible !important;
              background-color: #ffffff !important;
              color: #000000 !important;
            }
            .receipt-cutter-spacer {
              display: block !important;
              min-height: 48mm !important;
              height: 48mm !important;
              width: 100% !important;
              clear: both !important;
              margin: 0 !important;
              padding: 0 !important;
              visibility: visible !important;
            }
          }
          /* Screen preview inside popup window */
          @media screen {
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              background: #f1f5f9 !important;
              padding: 12px 0;
              width: 100% !important;
              max-width: 100% !important;
            }
            .receipt-content-wrapper {
              width: 380px !important;
              max-width: 100% !important;
              background: #ffffff !important;
              box-shadow: 0 4px 14px rgba(0,0,0,0.15);
              padding: 14px !important;
              margin-bottom: 20px;
            }
            .receipt-cutter-spacer {
              display: block !important;
              height: 10px !important;
              min-height: 10px !important;
            }
          }

          /* Standalone Print Utility Classes to ensure full-width spreading regardless of external Tailwind loading */
          .thermal-full-width {
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .thermal-table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: fixed !important;
            box-sizing: border-box !important;
          }
          .thermal-table td, .thermal-table th {
            box-sizing: border-box !important;
            vertical-align: middle !important;
          }
          .thermal-box {
            border: 1.5px solid #000000 !important;
            background-color: #ffffff !important;
            box-sizing: border-box !important;
          }
          .thermal-box-thick {
            border: 2px solid #000000 !important;
            background-color: #ffffff !important;
            box-sizing: border-box !important;
          }
          .thermal-badge {
            background-color: #000000 !important;
            color: #ffffff !important;
            font-weight: 900 !important;
            display: inline-block !important;
            box-sizing: border-box !important;
          }
          ${styleContent}
        </style>
      </head>
      <body>
        ${bodyContent}
        <script>
          function runPrint() {
            window.focus();
            window.print();
            setTimeout(() => {
              try { window.close(); } catch(e) {}
            }, 1200);
          }
          if (document.readyState === 'complete') {
            setTimeout(runPrint, 350);
          } else {
            window.addEventListener('load', () => setTimeout(runPrint, 350));
          }
        </script>
      </body>
    </html>
  `;

  // 1. Try window.open first
  let printWindow: Window | null = null;
  try {
    printWindow = window.open('', '_blank', 'width=450,height=750');
  } catch (err) {
    printWindow = null;
  }

  if (printWindow && !printWindow.closed) {
    try {
      printWindow.document.open();
      printWindow.document.write(fullHtml);
      printWindow.document.close();
      return;
    } catch (e) {
      // Fall through to iframe printing if cross-window write fails
    }
  }

  // 2. Guaranteed In-Page Hidden iFrame Print Fallback (bypasses popup blockers and webview limits)
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(fullHtml);
    doc.close();
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (err) {
        console.error('iFrame print error:', err);
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 3000);
      }
    }, 400);
  }
}
