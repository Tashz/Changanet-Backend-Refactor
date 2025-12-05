/**
 * Configuración de Passport.js
 * Estrategia: Google OAuth 2.0
 */
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from './prisma.js'; // ✅ Usamos el singleton desde config
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'MISSING_ID',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'MISSING_SECRET',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3002/api/auth/google/callback',
    scope: ['profile', 'email'],
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
            return done(new Error("Google account has no email"), undefined);
        }
        // 1. Buscamos usuario existente
        let user = await prisma.usuarios.findUnique({
            where: { email }
        });
        if (user) {
            // 2. Si existe pero no tiene Google vinculado, lo vinculamos
            if (!user.google_id) {
                user = await prisma.usuarios.update({
                    where: { id: user.id },
                    data: {
                        google_id: profile.id,
                        url_foto_perfil: user.url_foto_perfil || profile.photos?.[0]?.value,
                        esta_verificado: true, // Google verifica el email implícitamente
                    }
                });
            }
        }
        else {
            // 3. Si no existe, creamos uno nuevo
            user = await prisma.usuarios.create({
                data: {
                    nombre: profile.displayName,
                    email: email,
                    google_id: profile.id,
                    url_foto_perfil: profile.photos?.[0]?.value,
                    rol: 'cliente', // Por defecto
                    esta_verificado: true,
                    hash_contrasena: null // Usuario social no tiene password
                }
            });
        }
        // Passport guardará esto en req.user
        // Mapeamos al tipo Express.User para consistencia
        const safeUser = {
            id: user.id,
            email: user.email,
            nombre: user.nombre,
            rol: user.rol,
            esta_verificado: user.esta_verificado,
            bloqueado: user.bloqueado,
            google_id: user.google_id,
            url_foto_perfil: user.url_foto_perfil
        };
        return done(null, safeUser);
    }
    catch (error) {
        console.error('❌ Google Strategy Error:', error);
        return done(error, undefined);
    }
}));
// Serialización: Qué guardamos en la sesión (solo el ID)
passport.serializeUser((user, done) => {
    done(null, user.id);
});
// Deserialización: Recuperamos el usuario completo a partir del ID
passport.deserializeUser(async (id, done) => {
    try {
        const user = await prisma.usuarios.findUnique({ where: { id } });
        if (user) {
            // Adaptamos al tipo Express.User
            const safeUser = {
                id: user.id,
                email: user.email,
                nombre: user.nombre,
                rol: user.rol,
                esta_verificado: user.esta_verificado,
                bloqueado: user.bloqueado,
                google_id: user.google_id,
                url_foto_perfil: user.url_foto_perfil
            };
            done(null, safeUser);
        }
        else {
            done(null, null);
        }
    }
    catch (error) {
        done(error, null);
    }
});
export default passport;
