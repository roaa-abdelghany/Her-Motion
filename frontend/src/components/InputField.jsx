function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  hideLabel = false,
  className = '',
  inputClassName = '',
  required = false,
  ...rest
}) {
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'app-label'}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className={[
          'app-input mt-2',
          error
            ? 'border-red-500 focus:ring-red-600 dark:border-red-400 dark:focus:ring-red-400'
            : '',
          inputClassName,
        ]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...rest}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-[11px] app-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} aria-live="polite" className="mt-1 text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default InputField;
