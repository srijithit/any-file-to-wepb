import React from 'react';
import { Sliders, Maximize2, Palette, Sparkles, Zap } from 'lucide-react';

export const SettingsPanel = ({ settings, setSettings, onReapplyAll, fileCount }) => {
  const handleQualityChange = (e) => {
    setSettings(prev => ({ ...prev, quality: parseFloat(e.target.value) }));
  };

  const handleLosslessToggle = () => {
    setSettings(prev => ({ ...prev, lossless: !prev.lossless }));
  };

  const handleResizeModeChange = (e) => {
    setSettings(prev => ({ ...prev, resizeMode: e.target.value }));
  };

  const handleScalePercentChange = (e) => {
    setSettings(prev => ({ ...prev, scalePercent: parseInt(e.target.value, 10) }));
  };

  const handleBgColorChange = (e) => {
    setSettings(prev => ({ ...prev, backgroundColor: e.target.value }));
  };

  return (
    <div className="glass-card settings-panel">
      <div className="card-header">
        <h3 className="card-title">
          <Sliders size={20} style={{ color: 'var(--accent-primary)' }} />
          WebP Parameters
        </h3>
        {fileCount > 0 && (
          <button className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={onReapplyAll}>
            <Zap size={14} /> Apply to All
          </button>
        )}
      </div>

      <div className="settings-group">
        {/* Quality Slider */}
        <div className="setting-item">
          <div className="setting-label">
            <span>Compression Quality</span>
            <span className="setting-value">{Math.round(settings.quality * 100)}%</span>
          </div>
          <input 
            type="range" 
            min="0.05" 
            max="1.0" 
            step="0.01" 
            value={settings.quality}
            disabled={settings.lossless}
            onChange={handleQualityChange} 
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Smaller File</span>
            <span>Balanced (80-85%)</span>
            <span>Max Quality</span>
          </div>
        </div>

        {/* Lossless Toggle */}
        <div className="setting-item">
          <div className="toggle-switch" onClick={handleLosslessToggle}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Lossless WebP</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Preserve perfect pixel accuracy</div>
            </div>
            <div className={`toggle-pill ${settings.lossless ? 'active' : ''}`}>
              <div className="toggle-knob" />
            </div>
          </div>
        </div>

        {/* Resize Controls */}
        <div className="setting-item">
          <div className="setting-label">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Maximize2 size={16} /> Dimensions / Scaling
            </span>
          </div>
          <select className="custom-select" value={settings.resizeMode} onChange={handleResizeModeChange}>
            <option value="original">Original Dimensions (100%)</option>
            <option value="percentage">Scale by Percentage</option>
            <option value="custom">Custom Width / Height</option>
          </select>

          {settings.resizeMode === 'percentage' && (
            <div style={{ marginTop: '0.5rem' }}>
              <div className="setting-label">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Scale Factor</span>
                <span className="setting-value">{settings.scalePercent}%</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="200" 
                step="5" 
                value={settings.scalePercent}
                onChange={handleScalePercentChange}
              />
            </div>
          )}

          {settings.resizeMode === 'custom' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Width (px)</label>
                <input 
                  type="number" 
                  className="custom-input" 
                  placeholder="e.g. 1920" 
                  value={settings.customWidth || ''}
                  onChange={(e) => setSettings(prev => ({ ...prev, customWidth: e.target.value }))}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Height (px)</label>
                <input 
                  type="number" 
                  className="custom-input" 
                  placeholder="Auto (Aspect)" 
                  value={settings.customHeight || ''}
                  onChange={(e) => setSettings(prev => ({ ...prev, customHeight: e.target.value }))}
                />
              </div>
            </div>
          )}
        </div>

        {/* Transparency / Background Filler */}
        <div className="setting-item">
          <div className="setting-label">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Palette size={16} /> Transparent Alpha Filler
            </span>
          </div>
          <select className="custom-select" value={settings.backgroundColor} onChange={handleBgColorChange}>
            <option value="transparent">Preserve Alpha Transparency</option>
            <option value="#ffffff">White Background (#ffffff)</option>
            <option value="#000000">Black Background (#000000)</option>
            <option value="#0a0d14">Theme Dark Background</option>
          </select>
        </div>
      </div>
    </div>
  );
};
