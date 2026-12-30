'use client';

import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import { INDUSTRIES } from '@/lib/industry';

type Props = SelectHTMLAttributes<HTMLSelectElement> & { label?: ReactNode };

/** Optional industry question, styled like the other form fields. */
export default function IndustrySelect({ label = 'Industry (optional)', ...select }: Props) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" name="industry" {...select}>
        <option value="">Choose one</option>
        {INDUSTRIES.map((i) => (
          <option key={i}>{i}</option>
        ))}
      </select>
    </div>
  );
}
