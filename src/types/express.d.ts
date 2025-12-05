import { Express } from 'express';

declare global {
    namespace Express {
        interface User {
            id: string;
            email: string;
            nombre?: string | null;
            rol: string;
            esta_verificado: boolean;
            bloqueado?: boolean;
            google_id?: string | null;
            url_foto_perfil?: string | null;
        }
    }
}
