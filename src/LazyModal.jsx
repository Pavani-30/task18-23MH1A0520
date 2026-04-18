import React from 'react';

const LazyModal = ({ isOpen, onClose, content }) => {
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose} style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', 
      alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{
        background: '#fff', padding: '20px', borderRadius: '8px', maxWidth: '500px'
      }}>
        <h2>Article Details</h2>
        <p>{content}</p>
        <button onClick={onClose} style={{marginTop: '10px', padding: '8px 16px', background: '#0066cc', color: '#fff', border: 'none', cursor: 'pointer'}}>Close</button>
      </div>
    </div>
  );
};

export default LazyModal;
