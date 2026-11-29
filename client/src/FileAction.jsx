import { useEffect, useState } from 'react';
import { useAuth } from './auth.jsx';
import { useFormAction } from './forms.jsx';

export function FileAction({ path, filename, label, preview = false }) {
  const { authorizedRequest } = useAuth();
  const [pdfUrl, setPdfUrl] = useState(null);
  const action = useFormAction();
  useEffect(() => {
    if (pdfUrl) return () => URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  function getFile() {
    action.run(async () => {
      const file = await authorizedRequest(path, { file: true });
      const url = URL.createObjectURL(file);
      if (preview) {
        setPdfUrl(url);
        return;
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  return (
    <div className="stack file-action">
      <div className="actions">
        <button type="button" className="button button-secondary" disabled={action.pending} onClick={getFile}>
          {action.pending ? 'Loading file…' : label}
        </button>
        {pdfUrl && <>
          <a className="text-link" href={pdfUrl} target="_blank" rel="noreferrer">Open PDF in a new tab</a>
          <a className="text-link" href={pdfUrl} download={filename}>Download PDF</a>
        </>}
      </div>
      {action.error && <p className="form-error" role="alert">{action.error.message}</p>}
    </div>
  );
}
