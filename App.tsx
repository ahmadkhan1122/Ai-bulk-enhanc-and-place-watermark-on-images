import React, { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ImageGrid } from './components/ImageGrid';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { RemoveIcon } from './components/icons';
import type { ImageFile, EnhancementOption } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { applyWatermark } from './utils/imageUtils';
import { enhanceImage } from './services/geminiService';
import { MAX_IMAGES, ENHANCEMENT_OPTIONS } from './constants';

const App: React.FC = () => {
    const [images, setImages] = useState<ImageFile[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
    const [globalEnhancement, setGlobalEnhancement] = useState<EnhancementOption>('4K');
    const [isWatermarkEnabled, setIsWatermarkEnabled] = useState(false);
    const [watermarkSrc, setWatermarkSrc] = useState<string | null>(null);
    const [watermarkFile, setWatermarkFile] = useState<File | null>(null);
    const [batchImageIds, setBatchImageIds] = useState<Set<string>>(new Set());

    const handleFilesSelect = useCallback((files: FileList) => {
        const newImages: ImageFile[] = Array.from(files)
            .slice(0, MAX_IMAGES - images.length)
            .map(file => ({
                id: `${file.name}-${Date.now()}`,
                file,
                originalSrc: URL.createObjectURL(file),
                enhancedSrc: null,
                status: 'pending',
                selectedEnhancement: globalEnhancement,
                progress: 0,
            }));
        setImages(prev => [...prev, ...newImages]);
    }, [images.length, globalEnhancement]);

    const updateImageState = (id: string, updates: Partial<ImageFile>) => {
        setImages(prev => prev.map(img => img.id === id ? { ...img, ...updates } : img));
    };

    const handleGlobalEnhancementChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        const newEnhancement = e.target.value as EnhancementOption;
        setGlobalEnhancement(newEnhancement);
        setImages(prevImages =>
            prevImages.map(img =>
                img.status === 'pending' ? { ...img, selectedEnhancement: newEnhancement } : img
            )
        );
    }, []);

    const handleWatermarkSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setWatermarkFile(file);
            const reader = new FileReader();
            reader.onload = (event) => {
                setWatermarkSrc(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveWatermark = () => {
        setWatermarkFile(null);
        setWatermarkSrc(null);
    };

    const handleEnhanceImage = useCallback(async (id: string) => {
        const image = images.find(img => img.id === id);
        if (!image || image.status === 'processing') return;

        updateImageState(id, { status: 'processing', error: undefined, progress: 0 });

        const progressInterval = setInterval(() => {
            setImages(prevImages => prevImages.map(img => {
                if (img.id === id && img.status === 'processing' && (img.progress ?? 0) < 95) {
                    const currentProgress = img.progress ?? 0;
                    const increment = Math.random() * 5 + 2; // Simulate variable progress
                    return { ...img, progress: Math.min(currentProgress + increment, 95) };
                }
                return img;
            }));
        }, 400);

        try {
            const base64Data = await fileToBase64(image.file);
            const enhancedSrc = await enhanceImage(base64Data, image.file.type, image.selectedEnhancement);

            let finalSrc = enhancedSrc;
            if (isWatermarkEnabled && watermarkSrc) {
                try {
                    finalSrc = await applyWatermark(enhancedSrc, watermarkSrc);
                } catch (watermarkError) {
                    console.error("Failed to apply watermark:", watermarkError);
                    // Continue with the un-watermarked image if watermarking fails
                }
            }

            clearInterval(progressInterval);
            updateImageState(id, { status: 'completed', enhancedSrc: finalSrc, progress: 100 });
        } catch (error) {
            clearInterval(progressInterval);
            console.error("Enhancement failed:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            updateImageState(id, { status: 'error', error: errorMessage, progress: 0 });
        }
    }, [images, isWatermarkEnabled, watermarkSrc]);

    const handleEnhanceAll = useCallback(async () => {
        const pendingImages = images.filter(img => img.status === 'pending');
        if (pendingImages.length === 0) return;

        setIsProcessing(true);
        setBatchImageIds(new Set(pendingImages.map(img => img.id)));
        
        await Promise.allSettled(
            pendingImages.map(image => handleEnhanceImage(image.id))
        );
        
        setIsProcessing(false);
    }, [images, handleEnhanceImage]);

    const handleDownloadAll = useCallback(async () => {
        const completedImages = images.filter(img => img.status === 'completed' && img.enhancedSrc);
        if (completedImages.length === 0) return;

        const zip = new JSZip();

        for (const image of completedImages) {
            if (image.enhancedSrc) {
                const response = await fetch(image.enhancedSrc);
                const blob = await response.blob();
                const fileName = `enhanced-${image.file.name}`;
                zip.file(fileName, blob);
            }
        }
        
        const content = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'enhanced-images.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, [images]);

    const handleClearAll = useCallback(() => {
        images.forEach(image => URL.revokeObjectURL(image.originalSrc));
        setImages([]);
    }, [images]);



    const handleRemoveImage = useCallback((id: string) => {
        setImages(prev => {
            const imageToRemove = prev.find(img => img.id === id);
            if (imageToRemove) {
                URL.revokeObjectURL(imageToRemove.originalSrc);
            }
            return prev.filter(img => img.id !== id);
        });
    }, []);

    const handleEnhancementChange = useCallback((id: string, enhancement: EnhancementOption) => {
        updateImageState(id, { selectedEnhancement: enhancement });
    }, []);
    
    const pendingCount = images.filter(i => i.status === 'pending').length;
    const completedCount = images.filter(i => i.status === 'completed').length;
    const hasPendingImages = pendingCount > 0;
    const isProcessingAny = images.some(img => img.status === 'processing') || isProcessing;

    const batchTotal = batchImageIds.size;
    const batchCompleted = images.filter(img => batchImageIds.has(img.id) && (img.status === 'completed' || img.status === 'error')).length;
    const batchProgress = batchTotal > 0 ? (batchCompleted / batchTotal) * 100 : 0;

    return (
        <div className="min-h-screen bg-slate-900 text-gray-200 font-sans">
            <Header />
            <main className="container mx-auto px-4 py-8">
                <div className="max-w-5xl mx-auto">
                    <div className="bg-slate-800/50 rounded-xl p-6 md:p-8 border border-slate-700 shadow-2xl shadow-slate-950/50 mb-8">
                        <h2 className="text-xl font-semibold text-cyan-400 mb-2">Upload Your Images</h2>
                        <p className="text-slate-400 mb-6">Select up to {MAX_IMAGES} images to upscale and enhance.</p>
                        <ImageUploader onFilesSelect={handleFilesSelect} disabled={images.length >= MAX_IMAGES} />
                        
                        <div className="mt-6 border-t border-slate-700 pt-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-cyan-400">Watermark Settings</h3>
                                <div className="flex items-center">
                                    <label htmlFor="enable-watermark" className="text-sm font-medium text-slate-300 mr-3">
                                        Apply Watermark
                                    </label>
                                    <label htmlFor="enable-watermark" className="inline-flex relative items-center cursor-pointer">
                                        <input type="checkbox" checked={isWatermarkEnabled} onChange={(e) => setIsWatermarkEnabled(e.target.checked)} id="enable-watermark" className="sr-only peer" disabled={isProcessingAny} />
                                        <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                                    </label>
                                </div>
                            </div>
                            {isWatermarkEnabled && (
                                <div className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                                    {!watermarkSrc ? (
                                        <div className="flex flex-col sm:flex-row items-center gap-4">
                                            <label className="flex-grow w-full sm:w-auto px-4 py-2 text-center bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg shadow-md transition-all duration-300 cursor-pointer">
                                                Upload Watermark Image
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/png, image/jpeg, image/webp"
                                                    onChange={handleWatermarkSelect}
                                                    disabled={isProcessingAny}
                                                />
                                            </label>
                                            <p className="text-xs text-slate-500 mt-2 sm:mt-0 text-center sm:text-left flex-shrink">
                                                For best results, use a PNG with a transparent background.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-4">
                                            <img src={watermarkSrc} alt="Watermark preview" className="h-12 w-auto max-w-[100px] object-contain bg-white/10 rounded" />
                                            <div className="flex-grow min-w-0">
                                                <p className="text-sm font-medium text-slate-300 truncate">{watermarkFile?.name}</p>
                                                <p className="text-xs text-slate-500">Opacity: 55%, Centered</p>
                                            </div>
                                            <button onClick={handleRemoveWatermark} disabled={isProcessingAny} className="p-2 rounded-full hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0" aria-label="Remove watermark">
                                                <RemoveIcon className="w-5 h-5 text-red-400"/>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {images.length > 0 && (
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                            <p className="text-slate-400">{images.length} / {MAX_IMAGES} images selected.</p>
                            <div className="flex flex-wrap justify-center items-center gap-4">
                                <div className="flex items-center">
                                    <label htmlFor="global-enhancement" className="text-sm font-medium text-slate-400 mr-2 shrink-0">Quality for All:</label>
                                    <select
                                        id="global-enhancement"
                                        value={globalEnhancement}
                                        onChange={handleGlobalEnhancementChange}
                                        disabled={isProcessingAny}
                                        className="bg-slate-700 text-white p-2 rounded-md text-sm border border-slate-600 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                                        aria-label="Select global enhancement quality"
                                    >
                                        {ENHANCEMENT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                </div>
                                <button
                                    onClick={handleDownloadAll}
                                    disabled={isProcessingAny || completedCount === 0}
                                    className="px-6 py-2 bg-green-600 hover:bg-green-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                                >
                                    Download All ({completedCount})
                                </button>
                                <button
                                    onClick={handleEnhanceAll}
                                    disabled={!hasPendingImages || isProcessingAny}
                                    className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                                >
                                    {isProcessingAny ? 'Processing...' : `Enhance All (${pendingCount})`}
                                </button>
                                <button
                                    onClick={handleClearAll}
                                    disabled={isProcessingAny}
                                    className="px-6 py-2 bg-red-600 hover:bg-red-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                                >
                                    Clear All
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {isProcessing && batchImageIds.size > 0 && (
                        <div className="mb-6 bg-slate-800/50 rounded-xl p-6 border border-slate-700 shadow-lg">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-lg font-semibold text-cyan-400">
                                    Batch Processing...
                                </h3>
                                <p className="text-sm font-mono text-slate-300" aria-live="polite">
                                    {batchCompleted} / {batchTotal}
                                </p>
                            </div>
                            <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-cyan-500 to-blue-500 h-3 rounded-full"
                                    style={{ 
                                        width: `${batchProgress}%`,
                                        transition: 'width 0.5s ease-out'
                                    }}
                                    role="progressbar"
                                    aria-valuenow={batchProgress}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                ></div>
                            </div>
                            <p className="text-center text-xs text-slate-500 mt-3">
                                Enhancing your images. See individual progress on each card below.
                            </p>
                        </div>
                    )}

                    <ImageGrid
                        images={images}
                        onEnhance={handleEnhanceImage}
                        onRemove={handleRemoveImage}
                        onSelect={setSelectedImage}
                        onEnhancementChange={handleEnhancementChange}
                        isProcessingAny={isProcessingAny}
                    />
                </div>
            </main>
            {selectedImage && (
                <ImagePreviewModal
                    image={selectedImage}
                    onClose={() => setSelectedImage(null)}
                />
            )}
        </div>
    );
};

export default App;