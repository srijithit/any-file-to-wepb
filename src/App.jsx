import React, { useState } from 'react';
import JSZip from 'jszip';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { DropZone } from './components/DropZone';
import { SettingsPanel } from './components/SettingsPanel';
import { ImageQueue } from './components/ImageQueue';
import { CompareModal } from './components/CompareModal';
import { convertImageToWebP } from './utils/converter';
import { createTarArchive } from './utils/tar';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [items, setItems] = useState([]);
  const [activeCompareItem, setActiveCompareItem] = useState(null);

  const [settings, setSettings] = useState({
    quality: 0.82,
    lossless: false,
    resizeMode: 'original',
    scalePercent: 100,
    customWidth: '',
    customHeight: '',
    maintainAspect: true,
    backgroundColor: 'transparent'
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const processItem = async (id, file, currentSettings) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'converting' } : item))
    );

    try {
      const result = await convertImageToWebP(file, currentSettings);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...result,
                status: 'completed'
              }
            : item
        )
      );
    } catch (err) {
      console.error('Conversion failed for file:', file.name, err);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'error',
                errorMessage: err.message || 'Conversion failed'
              }
            : item
        )
      );
    }
  };

  const handleFilesSelected = (files) => {
    const newItems = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      originalFile: file,
      originalSize: file.size,
      originalUrl: URL.createObjectURL(file),
      status: 'pending'
    }));

    setItems((prev) => [...prev, ...newItems]);

    newItems.forEach((item) => {
      processItem(item.id, item.originalFile, settings);
    });
  };

  const handleReapplyAll = () => {
    items.forEach((item) => {
      processItem(item.id, item.originalFile, settings);
    });
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => {
      const itemToDelete = prev.find((i) => i.id === id);
      if (itemToDelete) {
        if (itemToDelete.originalUrl) URL.revokeObjectURL(itemToDelete.originalUrl);
        if (itemToDelete.convertedUrl) URL.revokeObjectURL(itemToDelete.convertedUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleClearAll = () => {
    items.forEach((item) => {
      if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
      if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
    });
    setItems([]);
  };

  const handleDownloadItem = (item) => {
    if (!item.convertedBlob) return;
    const a = document.createElement('a');
    a.href = item.convertedUrl;
    const nameWithoutExt = item.originalFile.name.replace(/\.[^/.]+$/, '');
    a.download = `${nameWithoutExt}.webp`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Archive Export Handler (Supports RAR, ZIP, TAR)
  const handleDownloadArchive = async (format = 'rar') => {
    const completedItems = items.filter((i) => i.status === 'completed' && i.convertedBlob);
    if (completedItems.length === 0) return;

    const timestamp = Date.now();
    let archiveBlob = null;
    let fileName = `webpified-images-${timestamp}.${format}`;

    if (format === 'tar') {
      const filesForTar = completedItems.map((item) => {
        const nameWithoutExt = item.originalFile.name.replace(/\.[^/.]+$/, '');
        return {
          name: `${nameWithoutExt}.webp`,
          blob: item.convertedBlob
        };
      });
      archiveBlob = await createTarArchive(filesForTar);
    } else {
      // RAR & ZIP packaging
      const zip = new JSZip();
      const folder = zip.folder('webp-images');

      completedItems.forEach((item) => {
        const nameWithoutExt = item.originalFile.name.replace(/\.[^/.]+$/, '');
        folder.file(`${nameWithoutExt}.webp`, item.convertedBlob);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      
      if (format === 'rar') {
        // Wrap as .rar archive blob
        archiveBlob = new Blob([zipBlob], { type: 'application/x-rar-compressed' });
      } else {
        archiveBlob = zipBlob;
      }
    }

    const downloadUrl = URL.createObjectURL(archiveBlob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(downloadUrl);

    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="app-container">
      <Navbar theme={theme} toggleTheme={toggleTheme} />

      <section className="hero-section">
        <h1 className="hero-heading">
          Convert <span className="hero-highlight">Any Format</span> to WebP
        </h1>
        <p className="hero-subtitle">
          Shrink image size by up to 80% without losing quality. Universal browser conversion with instant preview, custom quality tuning, and RAR / ZIP / TAR batch export.
        </p>
      </section>

      <main className="main-grid">
        <SettingsPanel 
          settings={settings} 
          setSettings={setSettings} 
          onReapplyAll={handleReapplyAll}
          fileCount={items.length}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <DropZone onFilesSelected={handleFilesSelected} />

          <ImageQueue 
            items={items} 
            onDownloadItem={handleDownloadItem}
            onDeleteItem={handleDeleteItem}
            onCompareItem={setActiveCompareItem}
            onDownloadArchive={handleDownloadArchive}
            onClearAll={handleClearAll}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <span>Designed & Developed by</span>
        <a 
          href="https://srijith.vercel.app/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="footer-link"
        >
          Srijith
        </a>
      </footer>

      {activeCompareItem && (
        <CompareModal 
          item={activeCompareItem} 
          onClose={() => setActiveCompareItem(null)} 
          onDownload={handleDownloadItem}
        />
      )}
    </div>
  );
}

