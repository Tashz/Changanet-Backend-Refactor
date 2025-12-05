/**
 * Servicio de autenticación
 * Gestiona Firebase Auth y la creación de perfiles en base de datos.
 */
import { auth } from '../config/firebaseAdmin.js'; // Asumimos que migrarás este config o usas allowJs
import { prisma } from '../server.js'; // ✅ IMPORTANTE: Usamos la instancia única del server
import bcrypt from 'bcryptjs';
/**
 * Crea un nuevo usuario en Firebase Auth.
 */
export const createUserWithEmailAndPassword = async (email, password, displayName = null) => {
    try {
        if (!auth)
            throw new Error('Firebase Auth no está disponible');
        const userRecord = await auth.createUser({
            email,
            password,
            displayName: displayName || undefined,
            emailVerified: false,
        });
        console.log('Usuario creado exitosamente:', userRecord.uid);
        return userRecord;
    }
    catch (error) {
        console.error('Error al crear usuario:', error);
        throw error;
    }
};
/**
 * Crea un perfil profesional completo (SQL + Firebase opcional).
 */
export const createProfessionalProfile = async (userData, profileData) => {
    try {
        const { email, password, name } = userData;
        const { specialty, yearsExperience, coverageArea, hourlyRate, profilePicturePath } = profileData;
        // Validación de negocio
        const existingUser = await prisma.usuarios.findUnique({ where: { email } });
        if (existingUser) {
            throw new Error('Este email ya está registrado');
        }
        if (!email || !password || !name || !specialty || !coverageArea || !hourlyRate) {
            throw new Error('Faltan campos obligatorios');
        }
        // Crear en Firebase (Opcional)
        let firebaseUser = null;
        try {
            firebaseUser = await createUserWithEmailAndPassword(email, password, name);
        }
        catch (firebaseError) {
            console.warn('No se pudo crear usuario en Firebase Auth:', firebaseError.message);
        }
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        // Transacción en BD: Creamos usuario y perfil atómicamente
        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.usuarios.create({
                data: {
                    email,
                    hash_contrasena: hashedPassword,
                    nombre: name,
                    rol: 'profesional',
                    esta_verificado: true,
                    google_id: firebaseUser ? firebaseUser.uid : null,
                },
            });
            const professionalProfile = await tx.perfiles_profesionales.create({
                data: {
                    usuario_id: user.id,
                    especialidad: specialty,
                    anos_experiencia: yearsExperience ? Number(yearsExperience) : null,
                    zona_cobertura: coverageArea,
                    tarifa_hora: Number(hourlyRate),
                    descripcion: `Profesional en ${specialty}`,
                    url_foto_perfil: profilePicturePath || null,
                    estado_verificacion: 'no_solicitado'
                },
            });
            return { user, professionalProfile };
        });
        console.log('Perfil profesional creado exitosamente:', result.professionalProfile.usuario_id);
        return result;
    }
    catch (error) {
        console.error('Error al crear perfil profesional:', error);
        throw error;
    }
};
export const getUserByEmail = async (email) => {
    if (!auth)
        throw new Error('Firebase Auth no está disponible');
    return await auth.getUserByEmail(email);
};
export const updateUser = async (uid, updates) => {
    if (!auth)
        throw new Error('Firebase Auth no está disponible');
    const userRecord = await auth.updateUser(uid, updates);
    console.log('Usuario actualizado en Firebase Auth:', uid);
    return userRecord;
};
export const deleteUser = async (uid) => {
    if (!auth)
        throw new Error('Firebase Auth no está disponible');
    await auth.deleteUser(uid);
    console.log('Usuario eliminado de Firebase Auth:', uid);
    return true;
};
export const verifyIdToken = async (idToken) => {
    if (!auth)
        throw new Error('Firebase Auth no está disponible');
    return await auth.verifyIdToken(idToken);
};
export const createCustomToken = async (uid) => {
    if (!auth)
        throw new Error('Firebase Auth no está disponible');
    return await auth.createCustomToken(uid);
};
export const sendEmailVerification = async (email) => {
    if (!auth)
        throw new Error('Firebase Auth no está disponible');
    // Lógica pendiente de configuración en consola Firebase
    console.log('Email de verificación simulado para:', email);
    return true;
};
