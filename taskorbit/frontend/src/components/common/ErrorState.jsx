export default function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <strong>We couldn’t load this data</strong>
      <p>{message}</p>
      {onRetry && (
        <button className="secondary-button" onClick={onRetry} type="button">
          Try again
        </button>
      )}
    </div>
  );
}
