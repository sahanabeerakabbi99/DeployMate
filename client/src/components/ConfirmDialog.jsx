import Modal from './Modal';

const ConfirmDialog = ({
  isOpen,
  title = 'Confirm Deletion',
  message,
  confirmLabel = 'Delete',
  isProcessing = false,
  onConfirm,
  onCancel,
}) => (
  <Modal isOpen={isOpen} title={title} onClose={onCancel} size="sm">
    <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>{message}</p>
    <div className="form-actions">
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onCancel}
        disabled={isProcessing}
      >
        Cancel
      </button>
      <button
        type="button"
        className="btn btn-danger"
        onClick={onConfirm}
        disabled={isProcessing}
      >
        {isProcessing && <span className="spinner spinner-sm" aria-hidden="true" />}
        {isProcessing ? 'Deleting...' : confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
