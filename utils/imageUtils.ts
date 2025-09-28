
export const applyWatermark = (baseImageSrc: string, watermarkImageSrc: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return reject(new Error('Could not get canvas context'));
        }

        const baseImage = new Image();
        baseImage.crossOrigin = 'anonymous'; // Required for loading data URLs into canvas
        
        baseImage.onload = () => {
            canvas.width = baseImage.width;
            canvas.height = baseImage.height;
            ctx.drawImage(baseImage, 0, 0);

            const watermarkImage = new Image();
            watermarkImage.crossOrigin = 'anonymous';
            
            watermarkImage.onload = () => {
                // Calculate position to center the watermark
                const x = (canvas.width - watermarkImage.width) / 2;
                const y = (canvas.height - watermarkImage.height) / 2;

                ctx.globalAlpha = 0.55; // Set opacity to 55%
                ctx.drawImage(watermarkImage, x, y);
                
                // Reset alpha for other potential drawings
                ctx.globalAlpha = 1.0;

                resolve(canvas.toDataURL()); // Returns a data URL for the new image
            };
            
            watermarkImage.onerror = (err) => reject(new Error('Failed to load watermark image.'));
            watermarkImage.src = watermarkImageSrc;
        };

        baseImage.onerror = (err) => reject(new Error('Failed to load base image.'));
        baseImage.src = baseImageSrc;
    });
};
