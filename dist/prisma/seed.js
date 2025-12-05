/**
 * Seed script para Changánet (Versión Estable - Prisma 6)
 * Genera 20 clientes y 20 profesionales con coordenadas reales.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
const prisma = new PrismaClient();
// --- 1. DATOS MAESTROS DE UBICACIÓN (CABA y GBA) ---
const zonasCoords = {
    'Palermo, CABA': { lat: -34.5889, lng: -58.4305 },
    'Recoleta, CABA': { lat: -34.5895, lng: -58.3974 },
    'Belgrano, CABA': { lat: -34.5627, lng: -58.4560 },
    'Caballito, CABA': { lat: -34.6179, lng: -58.4456 },
    'San Telmo, CABA': { lat: -34.6210, lng: -58.3732 },
    'Obelisco, CABA': { lat: -34.6037, lng: -58.3816 },
    'Quilmes, GBA': { lat: -34.7246, lng: -58.2608 },
    'Lanús, GBA': { lat: -34.7018, lng: -58.3892 },
    'Avellaneda, GBA': { lat: -34.6626, lng: -58.3657 },
    'Olivos, GBA': { lat: -34.5106, lng: -58.4965 }
};
const zonasNombres = Object.keys(zonasCoords);
const especialidades = [
    'Plomero', 'Electricista', 'Pintor', 'Albañil', 'Gasista',
    'Carpintero', 'Herrería', 'Cerrajería', 'Mecánica', 'Jardinería'
];
const nombresBase = ['Juan', 'Maria', 'Pedro', 'Lucia', 'Carlos', 'Ana', 'Miguel', 'Sofia', 'Luis', 'Elena', 'Diego', 'Valentina'];
const apellidosBase = ['Perez', 'Garcia', 'Rodriguez', 'Lopez', 'Martinez', 'Sanchez', 'Gonzalez', 'Fernandez'];
const descripciones = [
    'Profesional con 10 años de experiencia. Trabajo garantizado.',
    'Atención inmediata para urgencias las 24hs.',
    'Presupuestos sin cargo. Especialista en reparaciones del hogar.',
    'Trabajos prolijos y con materiales de primera calidad.',
    'Matriculado. Factura A y B disponible.'
];
// --- FUNCIONES AUXILIARES ---
function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function generarNombreCompleto() {
    return `${randomItem(nombresBase)} ${randomItem(apellidosBase)}`;
}
function generarTelefono() {
    return `+54 9 11 ${Math.floor(Math.random() * 9000000) + 1000000}`;
}
function generarFoto(index) {
    const gender = Math.random() > 0.5 ? 'men' : 'women';
    return `https://randomuser.me/api/portraits/${gender}/${index + 50}.jpg`;
}
// --- FUNCIÓN PRINCIPAL ---
async function main() {
    console.log('🌱 Iniciando seed de datos (20 Clientes / 20 Profesionales)...');
    try {
        // A. LIMPIEZA (Orden por dependencias)
        console.log('🧹 Limpiando base de datos...');
        await prisma.logros_usuario.deleteMany();
        await prisma.favoritos.deleteMany();
        await prisma.servicios.deleteMany();
        await prisma.servicios_recurrrentes.deleteMany();
        await prisma.pagos.deleteMany();
        await prisma.cotizacion_respuestas.deleteMany();
        await prisma.cotizaciones.deleteMany();
        await prisma.notificaciones.deleteMany();
        await prisma.disponibilidad.deleteMany();
        await prisma.mensajes.deleteMany();
        await prisma.resenas.deleteMany();
        await prisma.verification_requests.deleteMany();
        await prisma.perfiles_profesionales.deleteMany();
        await prisma.usuarios.deleteMany();
        const hashedPassword = await bcrypt.hash('123456', 10);
        // B. CREAR 20 CLIENTES
        console.log('👥 Creando 20 clientes...');
        const clientesData = [];
        for (let i = 0; i < 20; i++) {
            clientesData.push({
                nombre: generarNombreCompleto(),
                email: `cliente${i + 1}@test.com`,
                hash_contrasena: hashedPassword,
                rol: 'cliente',
                telefono: generarTelefono(),
                url_foto_perfil: generarFoto(i),
                esta_verificado: true
            });
        }
        await prisma.usuarios.createMany({ data: clientesData });
        // C. CREAR 20 PROFESIONALES
        console.log('🔧 Creando 20 profesionales con ubicación...');
        for (let i = 0; i < 20; i++) {
            const zonaNombre = zonasNombres[i % zonasNombres.length];
            const coords = zonasCoords[zonaNombre];
            const especialidad = especialidades[i % especialidades.length];
            await prisma.usuarios.create({
                data: {
                    nombre: generarNombreCompleto(),
                    email: `pro${i + 1}@test.com`,
                    hash_contrasena: hashedPassword,
                    rol: 'profesional',
                    telefono: generarTelefono(),
                    url_foto_perfil: generarFoto(i + 100),
                    esta_verificado: true,
                    perfil_profesional: {
                        create: {
                            especialidad: especialidad,
                            especialidades: JSON.stringify([especialidad]),
                            zona_cobertura: zonaNombre,
                            latitud: coords.lat,
                            longitud: coords.lng,
                            anos_experiencia: Math.floor(Math.random() * 15) + 1,
                            tarifa_hora: Math.floor(Math.random() * 10000) + 3000,
                            tipo_tarifa: 'hora',
                            calificacion_promedio: parseFloat((Math.random() * 2 + 3).toFixed(1)),
                            descripcion: randomItem(descripciones),
                            estado_verificacion: 'verificado',
                            verificado_en: new Date(),
                            esta_disponible: true
                        }
                    }
                }
            });
        }
        console.log('✅ Seed completado con éxito!');
        console.log('------------------------------------------------');
        console.log('🔑 CREDENCIALES DE PRUEBA:');
        console.log('   Cliente: cliente1@test.com  / 123456');
        console.log('   Pro:     pro1@test.com      / 123456');
    }
    catch (error) {
        console.error('❌ Error fatal en seed:', error);
        process.exit(1);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
