import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../config/prisma.js'; // Usamos el Singleton
// Placeholder services (Asumimos que existen o los crearemos luego)
// import { sendVerificationEmail, sendPasswordResetEmail } from '../services/emailService.js';
// --- UTILS ---
const generateToken = (userId, role) => {
    return jwt.sign({ userId, role }, process.env.JWT_SECRET || 'secret_dev_key', { expiresIn: '7d' });
};
const validatePassword = (password) => {
    const minLength = 8;
    const hasNum = /\d/.test(password);
    return password.length >= minLength && hasNum;
};
// --- CONTROLLERS ---
// 1. Registro de Cliente
export const register = async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        if (!validatePassword(password)) {
            return res.status(400).json({ error: 'La contraseña debe tener 8+ caracteres y un número.' });
        }
        const existingUser = await prisma.usuarios.findUnique({ where: { email } });
        if (existingUser)
            return res.status(409).json({ error: 'El email ya está registrado.' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const verificationToken = crypto.randomBytes(32).toString('hex');
        // Usamos nombres en Español según el Schema de Prisma
        const user = await prisma.usuarios.create({
            data: {
                nombre: name,
                email,
                hash_contrasena: hashedPassword,
                rol: role || 'cliente',
                esta_verificado: false,
                token_verificacion: verificationToken,
                token_expiracion: new Date(Date.now() + 24 * 60 * 60 * 1000)
            }
        });
        // TODO: await sendVerificationEmail(user.email, verificationToken);
        const token = generateToken(user.id, user.rol);
        res.status(201).json({
            message: 'Usuario registrado',
            token,
            user: { id: user.id, email: user.email, rol: user.rol }
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error en registro', details: error.message });
    }
};
// 2. Registro Profesional (Transacción)
export const registerProfessional = async (req, res) => {
    const { name, email, password, phone, specialty, experienceYears, coverageZone, hourlyRate, description } = req.body;
    try {
        const existingUser = await prisma.usuarios.findUnique({ where: { email } });
        if (existingUser)
            return res.status(400).json({ error: 'Email ya registrado' });
        const hashedPassword = await bcrypt.hash(password, 10);
        // Transacción: O se crean ambos, o ninguno
        const result = await prisma.$transaction(async (tx) => {
            const newUser = await tx.usuarios.create({
                data: {
                    nombre: name,
                    email,
                    hash_contrasena: hashedPassword,
                    telefono: phone,
                    rol: 'profesional',
                    esta_verificado: false,
                }
            });
            const newProfile = await tx.perfiles_profesionales.create({
                data: {
                    usuario_id: newUser.id,
                    especialidad: specialty,
                    anos_experiencia: Number(experienceYears) || 0,
                    zona_cobertura: coverageZone,
                    tarifa_hora: parseFloat(hourlyRate),
                    descripcion: description,
                }
            });
            return { newUser, newProfile };
        });
        const token = generateToken(result.newUser.id, result.newUser.rol);
        res.status(201).json({
            message: 'Profesional registrado',
            token,
            profile: result.newProfile
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al registrar profesional', details: error.message });
    }
};
// 3. Login
export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.usuarios.findUnique({ where: { email } });
        if (!user || !user.hash_contrasena) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        const isValid = await bcrypt.compare(password, user.hash_contrasena);
        if (!isValid)
            return res.status(401).json({ error: 'Credenciales inválidas' });
        const token = generateToken(user.id, user.rol);
        res.json({ message: 'Login exitoso', token, user: { id: user.id, nombre: user.nombre, rol: user.rol } });
    }
    catch (error) {
        res.status(500).json({ error: 'Error en login' });
    }
};
// 4. Google Callback (Web Flow)
// Passport ya validó al usuario y lo puso en req.user
export const googleCallback = async (req, res) => {
    try {
        const user = req.user;
        const token = generateToken(user.id, user.rol);
        // Redirigimos al frontend con el token en la URL
        // (En producción, considera usar cookies seguras o un postMessage)
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
    }
    catch (error) {
        res.redirect('/?error=auth_failed');
    }
};
// 5. Google Client Auth (Mobile/Direct Flow)
// Recibe datos directos del frontend
export const googleAuthFromClient = async (req, res) => {
    const { uid, email, name, photo } = req.body;
    try {
        if (!email)
            return res.status(400).json({ error: 'Faltan datos' });
        // Upsert: Crea si no existe, actualiza si existe
        const user = await prisma.usuarios.upsert({
            where: { email },
            update: {
                google_id: uid,
                url_foto_perfil: photo,
                esta_verificado: true
            },
            create: {
                email,
                nombre: name || 'Usuario Google',
                google_id: uid,
                url_foto_perfil: photo,
                rol: 'cliente',
                esta_verificado: true,
                hash_contrasena: null
            }
        });
        const token = generateToken(user.id, user.rol);
        res.json({ message: 'Login Google exitoso', token });
    }
    catch (error) {
        res.status(500).json({ error: 'Error Google Client', details: error.message });
    }
};
// 6. Utilidades de Cuenta
export const getCurrentUser = async (req, res) => {
    const user = req.user; // Viene del middleware
    res.json({ user });
};
export const forgotPassword = async (req, res) => {
    // Simulado por ahora para no bloquear
    res.json({ message: 'Si el email existe, se enviaron instrucciones.' });
};
export const resetPassword = async (req, res) => {
    // Simulado
    res.json({ message: 'Contraseña actualizada correctamente.' });
};
export const verifyEmail = async (req, res) => {
    // Simulado
    res.json({ message: 'Email verificado.' });
};
