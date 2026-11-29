import { useEffect, useId, useRef, useState } from 'react';

export function Field({ label, name, error, hint, as = 'input', children, ...props }) {
  const id = useId();
  const Control = as;
  const describedBy = [hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={id + '-hint'} className="hint">{hint}</p>}
      <Control id={id} name={name} aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined} {...props}>{children}</Control>
      {error && <p className="field-error" id={id + '-error'}>{error}</p>}
    </div>
  );
}

export function Choices({ legend, name, options, value, onChange, error, empty = 'No options are available.' }) {
  const id = useId();
  return (
    <fieldset className="choices" aria-describedby={error ? id : undefined}>
      <legend>{legend}</legend>
      {options.length ? (
        <div className="option-grid">
          {options.map((option) => (
            <label className="check-option" key={option.id}>
              <input type="checkbox" name={name} checked={value.includes(option.id)}
                aria-invalid={error ? true : undefined} aria-describedby={error ? id : undefined}
                onChange={(event) => onChange(event.target.checked
                  ? [...value, option.id] : value.filter((selected) => selected !== option.id))} />
              <span>{option.name}</span>
            </label>
          ))}
        </div>
      ) : <p className="hint">{empty}</p>}
      {error && <p className="field-error" id={id}>{error}</p>}
    </fieldset>
  );
}

export function FormFeedback({ action }) {
  return (
    <>
      {action.error && <p className="form-error" role="alert">{action.error.message}</p>}
      <p className={action.notice ? 'notice' : 'visually-hidden'} role="status">{action.notice}</p>
    </>
  );
}

export function useFormAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const gate = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function run(work, success) {
    if (gate.current) return;
    gate.current = true;
    setPending(true);
    setError(null);
    setNotice('');
    try {
      await work();
      if (mounted.current && success) setNotice(success);
    } catch (issue) {
      if (mounted.current) setError(issue);
    } finally {
      gate.current = false;
      if (mounted.current) setPending(false);
    }
  }

  function clearField(name) {
    if (!error?.fields?.[name]) return;
    const { [name]: cleared, ...fields } = error.fields;
    setError(Object.keys(fields).length ? { ...error, message: error.message, fields } : null);
  }

  return { pending, error, notice, run, clearField, setError };
}

export function formIssue(fields) {
  return Object.assign(new Error('Check the highlighted fields.'), { fields });
}
