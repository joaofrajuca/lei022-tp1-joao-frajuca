
function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null

  return (
    <div className="dialog-overlay" role="presentation">
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-message"
      >
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-message">{message}</p>

        <div className="dialog-actions">
          <button type="button" className="button-secondary" onClick={onCancel}>
            Cancelar
          </button>

          <button type="button" className="button-danger" onClick={onConfirm}>
            Confirmar eliminação
          </button>
        </div>
      </section>
    </div>
  )
}

export default ConfirmDialog
