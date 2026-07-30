/**
 * Core client-side Image to WebP conversion utility
 */

export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const convertImageToWebP = (file, options = {}) => {
  return new Promise((resolve, reject) => {
    const {
      quality = 0.82,
      lossless = false,
      resizeMode = 'original', // 'original', 'custom', 'percentage'
      scalePercent = 100,
      customWidth = null,
      customHeight = null,
      maintainAspect = true,
      backgroundColor = 'transparent'
    } = options;

    const startTime = performance.now();
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        // Compute Target Dimensions
        if (resizeMode === 'percentage' && scalePercent !== 100) {
          const ratio = scalePercent / 100;
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        } else if (resizeMode === 'custom' && (customWidth || customHeight)) {
          if (customWidth && customHeight && !maintainAspect) {
            width = parseInt(customWidth, 10);
            height = parseInt(customHeight, 10);
          } else if (customWidth && maintainAspect) {
            const ratio = parseInt(customWidth, 10) / width;
            width = parseInt(customWidth, 10);
            height = Math.round(height * ratio);
          } else if (customHeight && maintainAspect) {
            const ratio = parseInt(customHeight, 10) / height;
            height = parseInt(customHeight, 10);
            width = Math.round(width * ratio);
          }
        }

        // Ensure minimum dimensions
        width = Math.max(1, width);
        height = Math.max(1, height);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // Handle Background Fill if specified and not transparent
        if (backgroundColor && backgroundColor !== 'transparent') {
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, width, height);
        } else {
          ctx.clearRect(0, 0, width, height);
        }

        // Draw Image onto Canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Convert Canvas to WebP Blob
        const exportQuality = lossless ? 1.0 : Math.max(0.01, Math.min(1.0, quality));

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Canvas compilation to WebP failed'));
              return;
            }

            const endTime = performance.now();
            const convertedUrl = URL.createObjectURL(blob);
            const originalUrl = URL.createObjectURL(file);

            const savingsBytes = file.size - blob.size;
            const savingsPercent = file.size > 0 
              ? Math.round((savingsBytes / file.size) * 100)
              : 0;

            resolve({
              originalFile: file,
              originalUrl,
              originalSize: file.size,
              originalWidth: img.naturalWidth || img.width,
              originalHeight: img.naturalHeight || img.height,
              convertedBlob: blob,
              convertedUrl,
              convertedSize: blob.size,
              convertedWidth: width,
              convertedHeight: height,
              savingsBytes,
              savingsPercent,
              processingTimeMs: Math.round(endTime - startTime),
              format: 'image/webp'
            });
          },
          'image/webp',
          exportQuality
        );
      };

      img.onerror = () => {
        reject(new Error('Failed to load image file into browser context'));
      };

      img.src = e.target.result;
    };

    reader.onerror = () => {
      reject(new Error('File reader failed to parse image'));
    };

    reader.readAsDataURL(file);
  });
};
