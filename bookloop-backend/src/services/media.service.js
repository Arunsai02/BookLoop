const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const cloudinary = require('../config/cloudinary');
const config = require('../config');
const ApiError = require('../utils/ApiError');

const uploadDirectory = path.resolve(__dirname, '../../uploads/covers');
const imageFormats = {
  'image/jpeg': {
    extension: 'jpg',
    matches: (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  },
  'image/png': {
    extension: 'png',
    matches: (buffer) =>
      buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  },
  'image/webp': {
    extension: 'webp',
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP',
  },
};

const uploadCoverImage = async (file) => {
  if (!file) throw new ApiError(400, 'Choose an image to upload');

  const format = imageFormats[file.mimetype];
  if (!format || !format.matches(file.buffer)) {
    throw new ApiError(400, 'The uploaded file is not a valid JPEG, PNG, or WEBP image');
  }

  if (config.cloudinaryConfigured) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'bookloop/covers', resource_type: 'image' },
        (error, uploadedImage) => (error ? reject(error) : resolve(uploadedImage))
      );
      stream.end(file.buffer);
    });
    return result.secure_url;
  }

  const filename = `${crypto.randomUUID()}.${format.extension}`;
  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.writeFile(path.join(uploadDirectory, filename), file.buffer, { flag: 'wx' });
  return `/uploads/covers/${filename}`;
};

module.exports = { uploadCoverImage };
