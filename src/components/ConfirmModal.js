import React from 'react';
import './ConfirmModal.css';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onCancel}>Չեղարկել</button>
          <button className="confirm-btn" onClick={onConfirm}>Հաստատել</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
