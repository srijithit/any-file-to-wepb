import React, { useRef, useState, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, Clipboard, Plus } from 'lucide-react';

export const DropZone = ({ onFilesSelected }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter(file => 
        file.type.startsWith('image/') || file.name.match(/\.(png|jpe?g|gif|webp|bmp|svg|avif|heic|tiff|ico)$/i)
      );
      if (files.length > 0) {
        onFilesSelected(files);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      onFilesSelected(files);
    }
  };

  // Clipboard Paste Support
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            // Give pasted file a descriptive name
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const file = new File([blob], `clipboard-${timestamp}.png`, { type: blob.type });
            pastedFiles.push(file);
          }
        }
      }

      if (pastedFiles.length > 0) {
        onFilesSelected(pastedFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onFilesSelected]);

  return (
    <div 
      className={`dropzone-container ${isDragOver ? 'is-dragover' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        multiple 
        accept="image/*,.png,.jpg,.jpeg,.gif,.webp,.bmp,.svg,.avif,.heic,.tiff,.ico" 
        style={{ display: 'none' }} 
      />

      <div className="drop-icon-wrapper">
        <UploadCloud size={38} />
      </div>

      <h3 className="drop-title">Drag & Drop Any Image Here</h3>
      <p className="drop-sub">
        or browse files from your device • Paste directly with <kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>Ctrl + V</kbd>
      </p>

      <button className="btn-primary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
        <Plus size={18} />
        Choose Images
      </button>

      <div className="format-tags">
        {['PNG', 'JPG', 'GIF', 'SVG', 'BMP', 'AVIF', 'HEIC', 'TIFF', 'WEBP', 'ICO'].map((fmt) => (
          <span key={fmt} className="format-tag">.{fmt}</span>
        ))}
      </div>
    </div>
  );
};
