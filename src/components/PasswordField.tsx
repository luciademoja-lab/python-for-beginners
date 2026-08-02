import { useId, useState } from 'react';
import './PasswordField.css';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}

/**
 * Password input with a show/hide toggle.
 *
 * The toggle is a real <button type="button"> so it never submits the form,
 * and it is labelled for screen readers; aria-pressed tells assistive tech
 * whether the password is currently visible.
 */
export const PasswordField = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete = 'current-password',
  required = true,
}: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  const hintId = useId();

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input
          type={visible ? 'text' : 'password'}
          id={id}
          placeholder={placeholder}
          required={required}
          value={value}
          autoComplete={autoComplete}
          aria-describedby={hintId}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? '🙈' : '👁️'}
        </button>
      </div>
      <span id={hintId} className="sr-only">
        {visible ? 'Password is visible' : 'Password is hidden'}
      </span>
    </div>
  );
};

export default PasswordField;
