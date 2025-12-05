/**
 * Servicio de Almacenamiento (Corregido sin tipos externos)
 */
import { Storage } from '@google-cloud/storage';
// 👇 CAMBIO: Importamos cloudinary como 'any' y quitamos UploadApiResponse
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import { PassThrough } from 'stream';
import fs from 'fs';
// Configurar Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});
// Configurar Google Cloud Storage de forma segura
let bucket = null;
const bucketName = 'changanet-docs';
try {
    const keyPath = path.join(process.cwd(), 'keys', 'gcs-key.json');
    if (fs.existsSync(keyPath) || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        const storage = new Storage({
            keyFilename: fs.existsSync(keyPath) ? keyPath : undefined,
            projectId: 'changanet-notifications-477520'
        });
        bucket = storage.bucket(bucketName);
    }
    else {
        console.warn("⚠️ GCS Keys no encontradas. La subida de documentos PDF estará deshabilitada.");
    }
}
catch (e) {
    console.warn("⚠️ Error inicializando GCS:", e);
}
export const uploadVerificationDocument = async (fileBuffer, originalName, userId) => {
    if (!bucket)
        throw new Error("Google Cloud Storage no está configurado.");
    try {
        const sanitizedName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
        const timestamp = Date.now();
        const fileName = `${userId}/${timestamp}_${sanitizedName}`;
        const file = bucket.file(fileName);
        const metadata = {
            metadata: {
                originalName: originalName,
                uploadedBy: userId,
                uploadedAt: new Date().toISOString(),
                contentType: getContentType(originalName)
            }
        };
        await file.save(fileBuffer, metadata);
        console.log(`✅ Documento subido a GCS: ${fileName}`);
        return fileName;
    }
    catch (error) {
        console.error('❌ Error subiendo documento a GCS:', error);
        throw new Error('Error al subir el documento de verificación');
    }
};
export const getSignedUrl = async (fileName) => {
    if (!bucket)
        throw new Error("Google Cloud Storage no está configurado.");
    try {
        const file = bucket.file(fileName);
        const [url] = await file.getSignedUrl({
            version: 'v4',
            action: 'read',
            expires: Date.now() + 15 * 60 * 1000,
        });
        return url;
    }
    catch (error) {
        console.error('❌ Error generando URL firmada:', error);
        throw new Error('Error al generar URL de acceso al documento');
    }
};
const getContentType = (fileName) => {
    const ext = path.extname(fileName).toLowerCase();
    const contentTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.pdf': 'application/pdf'
    };
    return contentTypes[ext] || 'application/octet-stream';
};
export const validateFile = (buffer, mimeType, originalName) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(mimeType)) {
        throw new Error('Tipo de archivo no permitido. Solo se aceptan imágenes (JPG, PNG) y PDF.');
    }
    const maxSize = 5 * 1024 * 1024;
    if (buffer.length > maxSize) {
        throw new Error('El archivo es demasiado grande. Máximo 5MB permitido.');
    }
    return true;
};
// 👇 CAMBIO: Usamos 'any' en el retorno y en los callbacks
export const uploadImage = async (buffer, options = {}) => {
    try {
        const uploadOptions = {
            folder: options.folder || 'changanet/profiles',
            resource_type: 'image',
            ...options
        };
        if (Buffer.isBuffer(buffer)) {
            return new Promise((resolve, reject) => {
                // Tipamos error y result como 'any' para evitar conflictos
                const uploadStream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
                    if (error || !result) {
                        console.error('❌ Error subiendo imagen a Cloudinary:', error);
                        reject(new Error('Error al subir la imagen'));
                    }
                    else {
                        console.log('✅ Imagen subida a Cloudinary:', result.secure_url);
                        resolve(result);
                    }
                });
                const bufferStream = new PassThrough();
                bufferStream.end(buffer);
                bufferStream.pipe(uploadStream);
            });
        }
        else {
            const result = await cloudinary.uploader.upload(buffer, uploadOptions);
            console.log('✅ Imagen subida a Cloudinary:', result.secure_url);
            return result;
        }
    }
    catch (error) {
        console.error('❌ Error subiendo imagen a Cloudinary:', error);
        throw new Error('Error al subir la imagen');
    }
};
export const deleteImage = async (publicId) => {
    try {
        const cleanPublicId = publicId.replace('changanet/', '');
        const result = await cloudinary.uploader.destroy(`changanet/${cleanPublicId}`);
        console.log('✅ Imagen eliminada de Cloudinary:', cleanPublicId);
        return result;
    }
    catch (error) {
        console.error('❌ Error eliminando imagen de Cloudinary:', error);
        throw new Error('Error al eliminar la imagen');
    }
};
export const uploadDocument = async (buffer, fileName, mimeType, userId) => {
    return uploadImage(buffer, {
        folder: `changanet/verifications/${userId}`,
        resource_type: 'auto',
        public_id: `verification_${Date.now()}_${fileName}`,
        access_mode: 'authenticated'
    });
};
