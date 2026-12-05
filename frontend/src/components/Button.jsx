import { Link } from 'react-router-dom';

const baseClasses =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-3 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-stone-900';

const variantClasses = {
  primary:
    'bg-deep-rose text-white hover:bg-rose dark:bg-rose dark:text-stone-950 dark:hover:bg-blush',
  secondary:
    'border border-stone-300 bg-white text-stone-800 hover:bg-soft-gray dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700',
  ghost:
    'text-deep-rose hover:underline dark:text-blush',
  danger:
    'bg-red-700 text-white hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700',
};

function Button({
  children,
  to,
  type = 'button',
  variant = 'primary',
  onClick,
  className = '',
  disabled = false,
  ariaLabel,
  ...rest
}) {
  const classes = [baseClasses, variantClasses[variant] || variantClasses.primary, className]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={classes}
      disabled={disabled}
      aria-label={ariaLabel}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;
