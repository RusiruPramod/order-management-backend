import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

export const uploadToCloudinary = async (filePath, folder = 'herbal-products') => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: folder,
      width: 800,
      height: 800,
      crop: 'fill',
      quality: 'auto',
    });

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    throw new Error('Image upload failed');
  }
};

export const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return {
      success: result.result === 'ok',
      result: result
    };
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Image deletion failed');
  }
};

export default {
  uploadToCloudinary,
  deleteFromCloudinary
};