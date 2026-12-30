'use client';

import { useId, useState } from 'react';
import { COUNTRY_CODES, nationalDigits, phoneLengths } from '@/lib/phone';

type Props = {
  label: string;
  id?: string;
  /** For forms read with FormData: submits the full number under this name. */
  name?: string;
  value?: string;
  onChange?: (full: string) => void;
  error?: string;
  required?: boolean;
};

/** Country code and number, the length set by the country. Reports them as one value, "+91 9876543210", or "" while empty. */
export default function PhoneField({ label, id, name, value = '', onChange, error, required }: Props) {
  const auto = useId();
  const inputId = id ?? auto;
  const [start] = useState(() => /^(\+\d{1,3}) (\d*)$/.exec(value));
  const [code, setCode] = useState(start?.[1] ?? '+91');
  const [digits, setDigits] = useState(start?.[2] ?? '');

  const { min, max, words } = phoneLengths(code);

  const update = (nextCode: string, nextDigits: string) => {
    setCode(nextCode);
    setDigits(nextDigits);
    onChange?.(nextDigits ? `${nextCode} ${nextDigits}` : '');
  };

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <div className="phone-row">
        <select className="select" aria-label="Country code" autoComplete="tel-country-code" value={code} onChange={(e) => update(e.target.value, digits.slice(0, phoneLengths(e.target.value).max))}>
          {COUNTRY_CODES.map(([dial, short, country]) => (
            <option key={dial} value={dial} title={country}>
              {short} {dial}
            </option>
          ))}
        </select>
        <input
          id={inputId}
          className="input"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={`${words}-digit number`}
          pattern={`\\d{${min},${max}}`}
          title={`Enter ${words} digits`}
          required={required}
          value={digits}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-err` : undefined}
          onChange={(e) => update(code, nationalDigits(e.target.value, code))}
        />
      </div>
      {name && <input type="hidden" name={name} value={digits ? `${code} ${digits}` : ''} />}
      {error && (
        <span className="field-err" id={`${inputId}-err`}>
          {error}
        </span>
      )}
    </div>
  );
}
