import React, { useState, useRef, useEffect } from 'react';
import { X, Download, SlidersHorizontal } from 'lucide-react';
import { formatBytes } from '../utils/converter';

export const CompareModal = ({ item, onClose, onDownload }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const isDraggingRef = useRef(false);
  const containerRef = useRef(null);

  if (!item) return null;

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    percentage = Math.max(0, Math.min(100, percentage));
    setSliderPos(percentage);
  };

  const handleMouseDown = () => {
    isDraggingRef.current = true;
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleMouseMove = (e) => {
    if (isDraggingRef.current) {
      handleMove(e.clientX);
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.2rem' }}>Visual Quality Inspection</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {item.originalFile.name}
            </span>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Split Slider Canvas Container */}
          <div 
            ref={containerRef}
            className="compare-container"
            onMouseMove={handleMouseMove}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onTouchMove={handleTouchMove}
          >
            {/* Tag Labels */}
            <span className="compare-tag webp">Converted WebP ({formatBytes(item.convertedSize)})</span>
            <span className="compare-tag orig">Original ({formatBytes(item.originalSize)})</span>

            {/* Original Image (Full Background) */}
            <img 
              src={item.originalUrl} 
              alt="Original" 
              className="compare-img-orig" 
            />

            {/* WebP Image (Clipped Overlay) */}
            <div className="compare-webp-wrapper" style={{ width: `${sliderPos}%` }}>
              <img 
                src={item.convertedUrl} 
                alt="WebP" 
                className="compare-img-webp"
                style={{ width: containerRef.current?.getBoundingClientRect().width || '100%' }} 
              />
            </div>

            {/* Split Handle Divider Line */}
            <div className="compare-slider-divider" style={{ left: `${sliderPos}%` }}>
              <div className="compare-slider-handle">
                <SlidersHorizontal size={16} />
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div style={{ 
            display: 'flex', 
            justify: 'space-between', 
            alignItems: 'center', 
            width: '100%', 
            padding: '0.75rem 1rem', 
            background: 'var(--bg-card)', 
            borderRadius: 'var(--radius-md)', 
            border: '1px solid var(--border-subtle)' 
          }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Space Saved: </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--success)' }}>
                -{item.savingsPercent}% ({formatBytes(item.savingsBytes)})
              </span>
            </div>
            <button className="btn-primary" onClick={() => onDownload(item)}>
              <Download size={18} /> Download WebP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
