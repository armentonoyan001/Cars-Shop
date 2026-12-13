import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import './Notification.css';

const Notification = ({ message, type = 'info', onClose, duration = 5000 }) => {
  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircle className="icon success" />;
      case 'error': return <AlertCircle className="icon error" />;
      default: return <Info className="icon info" />;
    }
  };

  return (
    <div className={`notification-overlay`}>
      <div className={`notification-card ${type}`}>
        <div className="notification-content">
          {getIcon()}
          <span className="notification-message">{message}</span>
        </div>
        <button onClick={onClose} className="close-btn">
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default Notification;
