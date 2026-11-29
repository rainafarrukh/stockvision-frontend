// Profile picture in S3, one file per user in their own folder
import { getUrl, uploadData, remove } from 'aws-amplify/storage';

export const picturePath = ({ identityId }) => `profile-pictures/${identityId}/avatar`;

// Reuse the same link for 10 minutes, so the browser shows the copy it already downloaded
let cached = null;
let cachedAt = 0;
export const pictureUrl = () => {
  if (!cached || Date.now() - cachedAt > 10 * 60 * 1000) {
    cachedAt = Date.now();
    cached = getUrl({ path: picturePath, options: { validateObjectExistence: true } }).then((r) => r.url.toString());
  }
  return cached;
};

// Shrink the photo to at most 400 px before uploading, so it loads quickly
const shrink = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 400 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(resolve, 'image/jpeg', 0.9);
    };
    img.onerror = () => reject(new Error('That file is not an image.'));
    img.src = URL.createObjectURL(file);
  });

export const savePicture = async (file) => {
  await uploadData({ path: picturePath, data: await shrink(file), options: { contentType: 'image/jpeg' } }).result;
  cached = null; // the picture changed, so get a new link
  return pictureUrl();
};

export const deletePicture = async () => {
  await remove({ path: picturePath });
  cached = null;
};
