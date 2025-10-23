import { UploadedFile } from "../types";

export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // result is "data:mime/type;base64,the-real-base64-string"
            // we only want "the-real-base64-string"
            const base64String = (reader.result as string).split(',')[1];
            if (base64String) {
                resolve(base64String);
            } else {
                reject(new Error('Failed to extract base64 string from file.'));
            }
        };
        reader.onerror = error => reject(error);
    });
};
