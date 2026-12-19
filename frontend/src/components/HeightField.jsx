import { useState } from 'react';
import { Field } from './ui';

/**
 * Height input in the user's unit system.
 * `value` and `onChange` always use the display length: cm for metric, total inches for imperial.
 * Imperial shows two boxes (feet and inches), so 5 ft 7 in is entered as 5 and 7.
 */
export default function HeightField({ units, value, onChange, error, label = 'Height' }) {
  const imperial = units === 'imperial';
  const total = Number(value) || 0;
  const [ft, setFt] = useState(value === '' || value == null ? '' : String(Math.floor(total / 12)));
  const [inch, setInch] = useState(value === '' || value == null ? '' : String(Math.round((total % 12) * 10) / 10));

  if (!imperial) {
    return (
      <Field label={`${label} (cm)`} error={error}>
        {(p) => <input {...p} className="input" type="number" step="0.1" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />}
      </Field>
    );
  }

  const update = (f, i) => {
    setFt(f); setInch(i);
    if (f === '' && i === '') onChange('');
    else onChange(String(Math.round(((Number(f) || 0) * 12 + (Number(i) || 0)) * 100) / 100));
  };

  return (
    <fieldset className="field height-ft" aria-invalid={error ? 'true' : undefined}>
      <legend>{label} (feet and inches)</legend>
      <div className="height-row">
        <label className="height-box"><input className="input" type="number" min="0" max="8" step="1" inputMode="numeric" aria-label="Height, feet" value={ft} onChange={(e) => update(e.target.value, inch)} /><span>ft</span></label>
        <label className="height-box"><input className="input" type="number" min="0" max="11.9" step="0.5" inputMode="decimal" aria-label="Height, inches" value={inch} onChange={(e) => update(ft, e.target.value)} /><span>in</span></label>
      </div>
      {error && <span className="field-error" role="alert">{error}</span>}
    </fieldset>
  );
}
