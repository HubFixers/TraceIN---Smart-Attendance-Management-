import axios from "axios";

export const uploadToCloudinary = async (file: File): Promise<{success: boolean, url?: string, message: string}> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', import.meta.env.VITE_CLOUDINARY_API_KEY);
    formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  
    try {
      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/auto/upload`,
        formData
      );
      return {
        success: true,
        url: res.data.secure_url,
        message: 'Upload successful'
      };

    } catch (error) {
      console.error('Error uploading to Cloudinary:', error);
        return {success: false, message:'Upload failed'};
    }
  };
  