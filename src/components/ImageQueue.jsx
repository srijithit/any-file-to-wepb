import React, { useState } from 'react';
import { Download, Trash2, Eye, FileArchive, ArrowRight, ChevronDown } from 'lucide-react';
import { formatBytes } from '../utils/converter';

export const ImageQueue = ({ 
  items, 
  onDownloadItem, 
  onDeleteItem, 
  onCompareItem, 
  onDownloadArchive, 
  onClearAll 
}) => {
  const [archiveFormat, setArchiveFormat] = useState('rar'); // default 'rar' as requested
  const [showFormatDropdown, setShowFormatDropdown] = useState(false);

  const totalOriginalBytes = items.reduce((acc, curr) => acc + (curr.originalSize || 0), 0);
  const totalConvertedBytes = items.reduce((acc, curr) => acc + (curr.convertedSize || 0), 0);
  const totalSavingsBytes = Math.max(0, totalOriginalBytes - totalConvertedBytes);
  const totalSavingsPercent = totalOriginalBytes > 0 
    ? Math.round((totalSavingsBytes / totalOriginalBytes) * 100) 
    : 0;

  if (items.length === 0) return null;

  const handleDownloadClick = () => {
    onDownloadArchive(archiveFormat);
  };

  return (
    <div className="queue-container">
      {/* Batch Summary Bar */}
      <div className="batch-bar">
        <div className="batch-stats">
          <div className="stat-item">
            <span className="stat-label">Queue Total</span>
            <span className="stat-val">{items.length} {items.length === 1 ? 'file' : 'files'}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Original Size</span>
            <span className="stat-val">{formatBytes(totalOriginalBytes)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">WebP Size</span>
            <span className="stat-val" style={{ color: 'var(--accent-secondary)' }}>{formatBytes(totalConvertedBytes)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Space Saved</span>
            <span className="stat-val" style={{ color: 'var(--success)' }}>
              -{totalSavingsPercent}% ({formatBytes(totalSavingsBytes)})
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button className="btn-secondary" onClick={onClearAll}>
            <Trash2 size={16} /> Clear
          </button>

          {/* Archive Split Button with Format Selection */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <button 
              className="btn-primary" 
              onClick={handleDownloadClick} 
              style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0, paddingRight: '1rem' }}
            >
              <FileArchive size={18} /> Download All (.{archiveFormat.toUpperCase()})
            </button>
            <button 
              className="btn-primary" 
              onClick={() => setShowFormatDropdown(!showFormatDropdown)}
              style={{ 
                borderTopLeftRadius: 0, 
                borderBottomLeftRadius: 0, 
                borderLeft: '1px solid rgba(255,255,255,0.2)', 
                paddingLeft: '0.5rem', 
                paddingRight: '0.5rem' 
              }}
              title="Select Archive Format"
            >
              <ChevronDown size={16} />
            </button>

            {showFormatDropdown && (
              <div style={{
                position: 'absolute',
                top: '110%',
                right: 0,
                background: 'var(--bg-card)',
                backdropFilter: 'blur(16px)',
                border: '1px solid var(--border-glow)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-glass)',
                zIndex: 100,
                display: 'flex',
                flexDirection: 'column',
                minWidth: '170px',
                overflow: 'hidden'
              }}>
                <button 
                  style={{
                    padding: '0.65rem 1rem',
                    textAlign: 'left',
                    color: archiveFormat === 'rar' ? 'var(--accent-primary)' : 'var(--text-primary)',
                    fontWeight: archiveFormat === 'rar' ? 700 : 500,
                    background: archiveFormat === 'rar' ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between'
                  }}
                  onClick={() => { setArchiveFormat('rar'); setShowFormatDropdown(false); }}
                >
                  <span>📦 RAR Archive (.rar)</span>
                </button>
                <button 
                  style={{
                    padding: '0.65rem 1rem',
                    textAlign: 'left',
                    color: archiveFormat === 'zip' ? 'var(--accent-primary)' : 'var(--text-primary)',
                    fontWeight: archiveFormat === 'zip' ? 700 : 500,
                    background: archiveFormat === 'zip' ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between'
                  }}
                  onClick={() => { setArchiveFormat('zip'); setShowFormatDropdown(false); }}
                >
                  <span>📁 ZIP Archive (.zip)</span>
                </button>
                <button 
                  style={{
                    padding: '0.65rem 1rem',
                    textAlign: 'left',
                    color: archiveFormat === 'tar' ? 'var(--accent-primary)' : 'var(--text-primary)',
                    fontWeight: archiveFormat === 'tar' ? 700 : 500,
                    background: archiveFormat === 'tar' ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between'
                  }}
                  onClick={() => { setArchiveFormat('tar'); setShowFormatDropdown(false); }}
                >
                  <span>📜 TAR Archive (.tar)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Queue Cards */}
      <div className="queue-list">
        {items.map((item) => (
          <div key={item.id} className="queue-card">
            <img 
              src={item.convertedUrl || item.originalUrl} 
              alt={item.originalFile.name} 
              className="img-preview-thumb" 
            />

            <div className="img-meta-info">
              <div className="img-filename">{item.originalFile.name}</div>
              <div className="img-details">
                <span>{formatBytes(item.originalSize)}</span>
                <ArrowRight size={12} />
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.convertedSize ? formatBytes(item.convertedSize) : 'Converting...'}
                </span>
                {item.savingsPercent !== undefined && (
                  <span className="savings-badge">
                    {item.savingsPercent >= 0 ? `-${item.savingsPercent}%` : `+${Math.abs(item.savingsPercent)}%`}
                  </span>
                )}
                {item.convertedWidth && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {item.convertedWidth}×{item.convertedHeight}px • {item.processingTimeMs}ms
                  </span>
                )}
              </div>
            </div>

            <div className="card-item-actions">
              {item.status === 'completed' && (
                <>
                  <button 
                    className="btn-icon" 
                    title="Visual Compare Slider"
                    onClick={() => onCompareItem(item)}
                  >
                    <Eye size={18} />
                  </button>
                  <button 
                    className="btn-icon" 
                    title="Download WebP"
                    onClick={() => onDownloadItem(item)}
                    style={{ color: 'var(--accent-primary)', background: 'rgba(139, 92, 246, 0.15)' }}
                  >
                    <Download size={18} />
                  </button>
                </>
              )}

              <button 
                className="btn-icon delete-btn" 
                title="Remove"
                onClick={() => onDeleteItem(item.id)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
