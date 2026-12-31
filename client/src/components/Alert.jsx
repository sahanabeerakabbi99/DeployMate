import { IconCheckCircle, IconClose, IconXCircle } from './Icons';

const Alert = ({ type = 'info', message, onDismiss }) => {
  if (!message) return null;

  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <div className="alert-content">
        {type === 'success' && <IconCheckCircle size={17} />}
        {type === 'error' && <IconXCircle size={17} />}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="alert-close"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          <IconClose size={16} />
        </button>
      )}
    </div>
  );
};

export default Alert;
