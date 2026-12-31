const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => (
  <div className={`loading-container ${fullScreen ? 'loading-fullscreen' : ''}`}>
    <div className="spinner" role="status" aria-label={label} />
    <span>{label}</span>
  </div>
);

export default LoadingSpinner;
