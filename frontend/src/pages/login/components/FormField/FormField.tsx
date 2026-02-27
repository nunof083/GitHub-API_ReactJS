import styles from './FormField.module.scss';

interface FormFieldProps {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export default function FormField({
  label,
  type,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  disabled = false
}: FormFieldProps) {
  const inputId = `${label.toLowerCase().replace(/\s+/g, '-')}-field`;
  const errorId = `${inputId}-error`;

  return (
    <div className={`${styles.formField} ${error ? styles.hasError : ''}`}>
      <label htmlFor={inputId} className={styles.formLabel}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      <input
        id={inputId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles.formInput}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <span id={errorId} className={styles.fieldError} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}