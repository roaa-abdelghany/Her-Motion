import Button from './Button.jsx';

function ErrorBox({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-950"
    >
      <p className="font-heading text-lg font-medium text-red-800 dark:text-red-100">
        {title}
      </p>
      <p className="mt-2 text-sm text-red-700 dark:text-red-200">
        {message || 'Please try again in a moment.'}
      </p>
      {onRetry && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

export default ErrorBox;
