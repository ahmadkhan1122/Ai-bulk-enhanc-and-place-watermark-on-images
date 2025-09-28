
export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // The Gemini API expects the base64 string without the data URL prefix
            const base64Data = result.split(',')[1];
            if (!base64Data) {
                reject(new Error("Failed to extract base64 data from file."));
            } else {
                resolve(base64Data);
            }
        };
        reader.onerror = (error) => reject(error);
    });
};
