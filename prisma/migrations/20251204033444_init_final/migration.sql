-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDIENTE', 'APROBADO', 'LIBERADO', 'CANCELADO', 'REEMBOLSADO', 'EXPIRADO', 'FALLIDO');

-- CreateEnum
CREATE TYPE "WithdrawalStatus" AS ENUM ('PROCESANDO', 'PENDIENTE_VERIFICACION', 'EN_PROCESO', 'COMPLETADO', 'RECHAZADO', 'CANCELADO', 'FALLIDO');

-- CreateEnum
CREATE TYPE "CommissionType" AS ENUM ('PLATAFORMA', 'PROCESAMIENTO', 'RETIRO', 'AJUSTE', 'REEMBOLSO');

-- CreateEnum
CREATE TYPE "CommissionEventType" AS ENUM ('APLICADA', 'AJUSTADA', 'REEMBOLSADA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "NotificationPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateTable
CREATE TABLE "cotizacion_respuestas" (
    "id" TEXT NOT NULL,
    "cotizacion_id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "precio" DOUBLE PRECISION,
    "comentario" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respondido_en" TIMESTAMP(3),

    CONSTRAINT "cotizacion_respuestas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cotizaciones" (
    "id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "zona_cobertura" TEXT,
    "fotos_urls" TEXT,
    "profesionales_solicitados" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cotizaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coverage_zones" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "radius_km" DOUBLE PRECISION DEFAULT 5.0,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coverage_zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cuentas_bancarias" (
    "id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "cvu" TEXT NOT NULL,
    "alias" TEXT NOT NULL,
    "banco" TEXT,
    "titular" TEXT,
    "tipo_cuenta" TEXT,
    "es_principal" BOOLEAN NOT NULL DEFAULT false,
    "verificada" BOOLEAN NOT NULL DEFAULT false,
    "fecha_verificacion" TIMESTAMP(3),
    "verificada_por" TEXT,
    "datos_adicionales" JSONB,
    "creado_por" TEXT,
    "actualizado_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cuentas_bancarias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disponibilidad" (
    "id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "hora_inicio" TIMESTAMP(3) NOT NULL,
    "hora_fin" TIMESTAMP(3) NOT NULL,
    "esta_disponible" BOOLEAN NOT NULL DEFAULT true,
    "reservado_por" TEXT,
    "reservado_en" TIMESTAMP(3),
    "servicio_id" TEXT,

    CONSTRAINT "disponibilidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "favoritos" (
    "id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favoritos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logros" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "puntos" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "logros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logros_usuario" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "logro_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "logros_usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conversations" (
    "id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "last_message_at" TIMESTAMP(3),

    CONSTRAINT "conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mensajes" (
    "id" TEXT NOT NULL,
    "conversation_id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "message" TEXT,
    "image_url" TEXT,
    "status" TEXT NOT NULL DEFAULT 'sent',
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mensajes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "data" TEXT NOT NULL DEFAULT '{}',
    "channel" TEXT NOT NULL DEFAULT 'inapp',
    "status" TEXT NOT NULL DEFAULT 'unread',
    "priority" "NotificationPriority" NOT NULL DEFAULT 'NORMAL',
    "group_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMP(3),
    "opened_at" TIMESTAMP(3),
    "clicked_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "analytics_data" JSONB,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagos" (
    "id" TEXT NOT NULL,
    "servicio_id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "monto_total" DOUBLE PRECISION NOT NULL,
    "comision_plataforma" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monto_profesional" DOUBLE PRECISION NOT NULL,
    "monto_procesamiento" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "mercado_pago_id" TEXT,
    "mercado_pago_preference_id" TEXT,
    "estado" "PaymentStatus" NOT NULL DEFAULT 'PENDIENTE',
    "metodo_pago" TEXT,
    "fecha_pago" TIMESTAMP(3),
    "fecha_liberacion" TIMESTAMP(3),
    "fecha_liberacion_programada" TIMESTAMP(3),
    "fecha_expiracion_preference" TIMESTAMP(3),
    "url_comprobante" TEXT,
    "metadata" JSONB,
    "datos_adicionales" JSONB,
    "webhook_procesado" BOOLEAN NOT NULL DEFAULT false,
    "ultimo_webhook_procesado_en" TIMESTAMP(3),
    "intentos_webhook" INTEGER NOT NULL DEFAULT 0,
    "max_intentos_webhook" INTEGER NOT NULL DEFAULT 5,
    "referencia_externa" TEXT,
    "notas_admin" TEXT,
    "creado_por" TEXT,
    "actualizado_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "perfiles_profesionales" (
    "usuario_id" TEXT NOT NULL,
    "especialidad" TEXT NOT NULL,
    "especialidades" TEXT,
    "anos_experiencia" INTEGER,
    "zona_cobertura" TEXT NOT NULL,
    "latitud" DOUBLE PRECISION,
    "longitud" DOUBLE PRECISION,
    "tipo_tarifa" TEXT NOT NULL DEFAULT 'hora',
    "tarifa_hora" DOUBLE PRECISION,
    "tarifa_servicio" DOUBLE PRECISION,
    "tarifa_convenio" TEXT,
    "descripcion" TEXT,
    "url_foto_perfil" TEXT,
    "url_foto_portada" TEXT,
    "esta_disponible" BOOLEAN NOT NULL DEFAULT true,
    "calificacion_promedio" DOUBLE PRECISION,
    "estado_verificacion" TEXT NOT NULL DEFAULT 'pendiente',
    "verificado_en" TIMESTAMP(3),
    "url_documento_verificacion" TEXT,
    "coverage_zone_id" TEXT,
    "matricula" TEXT,
    "profile_completion_score" INTEGER DEFAULT 0,
    "profile_views_count" INTEGER DEFAULT 0,
    "last_profile_update" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "perfiles_profesionales_pkey" PRIMARY KEY ("usuario_id")
);

-- CreateTable
CREATE TABLE "professional_specialties" (
    "professional_id" TEXT NOT NULL,
    "specialty_id" TEXT NOT NULL,
    "is_primary" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "professional_specialties_pkey" PRIMARY KEY ("professional_id","specialty_id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked" BOOLEAN NOT NULL DEFAULT false,
    "device_id" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resenas" (
    "id" TEXT NOT NULL,
    "servicio_id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "calificacion" INTEGER NOT NULL,
    "comentario" TEXT,
    "url_foto" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resenas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "retiros" (
    "id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "cuenta_id" TEXT NOT NULL,
    "monto" DOUBLE PRECISION NOT NULL,
    "monto_comision" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monto_final" DOUBLE PRECISION NOT NULL,
    "estado" "WithdrawalStatus" NOT NULL DEFAULT 'PROCESANDO',
    "fecha_solicitud" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_procesado" TIMESTAMP(3),
    "fecha_acreditado" TIMESTAMP(3),
    "referencia_bancaria" TEXT,
    "notas" TEXT,
    "procesado_por" TEXT,
    "datos_adicionales" JSONB,
    "creado_por" TEXT,
    "actualizado_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "retiros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "servicios" (
    "id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "fecha_agendada" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completado_en" TIMESTAMP(3),
    "es_urgente" BOOLEAN NOT NULL DEFAULT false,
    "servicio_recurrente_id" TEXT,

    CONSTRAINT "servicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "servicios_recurrrentes" (
    "id" TEXT NOT NULL,
    "cliente_id" TEXT NOT NULL,
    "profesional_id" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "frecuencia" TEXT NOT NULL,
    "dia_semana" INTEGER,
    "dia_mes" INTEGER,
    "hora_inicio" TEXT NOT NULL,
    "duracion_horas" DOUBLE PRECISION NOT NULL,
    "tarifa_base" DOUBLE PRECISION NOT NULL,
    "descuento_recurrencia" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fecha_inicio" TIMESTAMP(3) NOT NULL,
    "fecha_fin" TIMESTAMP(3),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3),

    CONSTRAINT "servicios_recurrrentes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specialties" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "specialties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "hash_contrasena" TEXT,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "dni" TEXT,
    "rol" TEXT NOT NULL DEFAULT 'cliente',
    "esta_verificado" BOOLEAN NOT NULL DEFAULT false,
    "bloqueado" BOOLEAN NOT NULL DEFAULT false,
    "bloqueado_hasta" TIMESTAMP(3),
    "failed_login_attempts" INTEGER NOT NULL DEFAULT 0,
    "token_verificacion" TEXT,
    "token_expiracion" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3),
    "google_id" TEXT,
    "facebook_id" TEXT,
    "url_foto_perfil" TEXT,
    "fcm_token" TEXT,
    "sms_enabled" BOOLEAN NOT NULL DEFAULT false,
    "direccion" TEXT,
    "preferencias_servicio" TEXT,
    "notificaciones_push" BOOLEAN NOT NULL DEFAULT true,
    "notificaciones_email" BOOLEAN NOT NULL DEFAULT true,
    "notificaciones_sms" BOOLEAN NOT NULL DEFAULT false,
    "notificaciones_servicios" BOOLEAN NOT NULL DEFAULT true,
    "notificaciones_mensajes" BOOLEAN NOT NULL DEFAULT true,
    "notificaciones_pagos" BOOLEAN NOT NULL DEFAULT true,
    "notificaciones_marketing" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_requests" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "documento_url" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    "comentario_admin" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revisado_en" TIMESTAMP(3),
    "revisado_por" TEXT,

    CONSTRAINT "verification_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity_verification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "document_type" TEXT NOT NULL,
    "document_front_url" TEXT NOT NULL,
    "document_back_url" TEXT,
    "selfie_url" TEXT,
    "biometric_data" TEXT,
    "biometric_verified" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "admin_review_notes" TEXT,
    "reviewed_by" TEXT,
    "verification_score" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "identity_verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "professional_reputation" (
    "user_id" TEXT NOT NULL,
    "average_rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "completed_jobs" INTEGER NOT NULL DEFAULT 0,
    "on_time_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "medals" TEXT NOT NULL DEFAULT '[]',
    "ranking_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "reputation_previous" DOUBLE PRECISION,
    "score_locked" BOOLEAN NOT NULL DEFAULT false,
    "last_calculation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "professional_reputation_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "reputation_history" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reputation_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resource_id" TEXT,
    "details" TEXT NOT NULL DEFAULT '{}',
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "professionals_availability" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "recurrence_type" TEXT NOT NULL DEFAULT 'single',
    "start_datetime" TIMESTAMP(3) NOT NULL,
    "end_datetime" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'America/Argentina/Buenos_Aires',
    "meta" TEXT NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "professionals_availability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "service_id" TEXT,
    "start_datetime" TIMESTAMP(3) NOT NULL,
    "end_datetime" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'web',
    "notes" TEXT,
    "cancellation_reason" TEXT,
    "confirmed_at" TIMESTAMP(3),
    "cancelled_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blocked_slots" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "start_datetime" TIMESTAMP(3) NOT NULL,
    "end_datetime" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "created_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blocked_slots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calendar_sync" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "external_calendar_id" TEXT,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "token_expires_at" TIMESTAMP(3),
    "sync_enabled" BOOLEAN NOT NULL DEFAULT true,
    "last_sync_at" TIMESTAMP(3),
    "sync_status" TEXT NOT NULL DEFAULT 'idle',
    "sync_error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendar_sync_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos_pagos" (
    "id" TEXT NOT NULL,
    "pago_id" TEXT NOT NULL,
    "tipo_evento" TEXT NOT NULL,
    "datos" JSONB NOT NULL,
    "procesado" BOOLEAN NOT NULL DEFAULT false,
    "procesado_en" TIMESTAMP(3),
    "procesado_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disputas_pagos" (
    "id" TEXT NOT NULL,
    "pago_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "evidencia_urls" JSONB,
    "estado" TEXT NOT NULL DEFAULT 'abierta',
    "fecha_apertura" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_resolucion" TIMESTAMP(3),
    "resolucion" TEXT,
    "notas_admin" TEXT,
    "reembolso_monto" DOUBLE PRECISION,
    "reembolso_procesado" BOOLEAN NOT NULL DEFAULT false,
    "reembolso_procesado_en" TIMESTAMP(3),
    "resuelto_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disputas_pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BudgetRequest" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "photos" TEXT NOT NULL DEFAULT '[]',
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "budgetRangeMin" DOUBLE PRECISION,
    "budgetRangeMax" DOUBLE PRECISION,
    "preferredDate" TIMESTAMP(3),
    "location" TEXT,
    "requirements" TEXT NOT NULL DEFAULT '{}',
    "totalOffers" INTEGER NOT NULL DEFAULT 0,
    "selectedOfferId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BudgetRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BudgetRequestProfessional" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "professionalId" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "responded" BOOLEAN NOT NULL DEFAULT false,
    "respondedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SENT',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BudgetRequestProfessional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BudgetOffer" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "professionalId" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "estimatedDays" INTEGER,
    "comments" TEXT,
    "photos" TEXT NOT NULL DEFAULT '[]',
    "availabilityDetails" TEXT,
    "offerStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "isSelected" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BudgetOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comisiones_historial" (
    "id" TEXT NOT NULL,
    "pago_id" TEXT,
    "retiro_id" TEXT,
    "servicio_id" TEXT,
    "tipo" "CommissionType" NOT NULL,
    "evento" "CommissionEventType" NOT NULL,
    "monto" DOUBLE PRECISION NOT NULL,
    "porcentaje" DOUBLE PRECISION,
    "descripcion" TEXT NOT NULL,
    "referencia" TEXT,
    "datos_adicionales" JSONB,
    "aplicado_por" TEXT,
    "aprobado_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comisiones_historial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commission_settings" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" "CommissionType" NOT NULL,
    "porcentaje" DOUBLE PRECISION NOT NULL,
    "monto_minimo" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monto_maximo" DOUBLE PRECISION,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_inicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_fin" TIMESTAMP(3),
    "condiciones" JSONB,
    "descripcion" TEXT,
    "creado_por" TEXT,
    "actualizado_por" TEXT,
    "aprobado_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "commission_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urgent_requests" (
    "id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "service_id" TEXT,
    "description" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "radius_km" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "price_estimate" DOUBLE PRECISION,
    "assigned_professional_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "urgent_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urgent_request_candidates" (
    "id" TEXT NOT NULL,
    "urgent_request_id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "distance_km" DOUBLE PRECISION NOT NULL,
    "responded" BOOLEAN NOT NULL DEFAULT false,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "urgent_request_candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urgent_assignments" (
    "id" TEXT NOT NULL,
    "urgent_request_id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'accepted',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "urgent_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urgent_pricing_rules" (
    "id" TEXT NOT NULL,
    "service_category" TEXT NOT NULL,
    "base_multiplier" DOUBLE PRECISION NOT NULL DEFAULT 1.5,
    "min_price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "urgent_pricing_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urgent_rejections" (
    "id" TEXT NOT NULL,
    "urgent_request_id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "reason" TEXT,
    "rejected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "urgent_rejections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urgent_tracking" (
    "id" TEXT NOT NULL,
    "urgent_request_id" TEXT NOT NULL,
    "previous_status" TEXT,
    "new_status" TEXT NOT NULL,
    "changed_by" TEXT,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "urgent_tracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "notification_type" TEXT NOT NULL,
    "in_app" BOOLEAN NOT NULL DEFAULT true,
    "push" BOOLEAN NOT NULL DEFAULT true,
    "email" BOOLEAN NOT NULL DEFAULT true,
    "sms" BOOLEAN NOT NULL DEFAULT false,
    "frequency" TEXT NOT NULL DEFAULT 'immediate',
    "quiet_hours_start" TEXT,
    "quiet_hours_end" TEXT,
    "marketing_enabled" BOOLEAN NOT NULL DEFAULT false,
    "device_settings" JSONB,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_queue" (
    "id" TEXT NOT NULL,
    "notification_id" TEXT NOT NULL,
    "retry_attempts" INTEGER NOT NULL DEFAULT 0,
    "scheduled_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_queue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_groups" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_analytics" (
    "id" TEXT NOT NULL,
    "notification_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "event_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_analytics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "hash_contrasena" TEXT,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "rol" TEXT NOT NULL DEFAULT 'admin',
    "esta_activo" BOOLEAN NOT NULL DEFAULT true,
    "ultimo_acceso" TIMESTAMP(3),
    "token_jwt" TEXT,
    "token_expiracion" TIMESTAMP(3),
    "permisos" TEXT NOT NULL DEFAULT '{}',
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_profile" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'support',
    "permissions" TEXT NOT NULL DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_audit_log" (
    "id" TEXT NOT NULL,
    "admin_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" TEXT,
    "details" TEXT NOT NULL DEFAULT '{}',
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "moderation_reports" (
    "id" TEXT NOT NULL,
    "reporter_id" TEXT NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "assigned_to" TEXT,
    "assigned_at" TIMESTAMP(3),
    "resolved_at" TIMESTAMP(3),
    "resolution_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "moderation_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certifications" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "issuing_organization" TEXT NOT NULL,
    "issue_date" TIMESTAMP(3),
    "expiry_date" TIMESTAMP(3),
    "credential_id" TEXT,
    "credential_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experiences" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3),
    "description" TEXT,
    "is_current" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_photos" (
    "id" TEXT NOT NULL,
    "professional_id" TEXT NOT NULL,
    "photo_url" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "category" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "portfolio_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL DEFAULT 'general',
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "typing_indicators" (
    "id" TEXT NOT NULL,
    "conversation_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "is_typing" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "typing_indicators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "csrf_tokens" (
    "session_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "csrf_tokens_pkey" PRIMARY KEY ("session_id")
);

-- CreateIndex
CREATE INDEX "cotizacion_respuestas_estado_idx" ON "cotizacion_respuestas"("estado");

-- CreateIndex
CREATE INDEX "cotizacion_respuestas_profesional_id_idx" ON "cotizacion_respuestas"("profesional_id");

-- CreateIndex
CREATE INDEX "cotizacion_respuestas_cotizacion_id_idx" ON "cotizacion_respuestas"("cotizacion_id");

-- CreateIndex
CREATE UNIQUE INDEX "cotizacion_respuestas_cotizacion_id_profesional_id_key" ON "cotizacion_respuestas"("cotizacion_id", "profesional_id");

-- CreateIndex
CREATE INDEX "cotizaciones_creado_en_idx" ON "cotizaciones"("creado_en");

-- CreateIndex
CREATE INDEX "cotizaciones_cliente_id_idx" ON "cotizaciones"("cliente_id");

-- CreateIndex
CREATE INDEX "idx_coverage_zones_active" ON "coverage_zones"("is_active");

-- CreateIndex
CREATE INDEX "idx_coverage_zones_city" ON "coverage_zones"("city", "state");

-- CreateIndex
CREATE UNIQUE INDEX "cuentas_bancarias_cvu_key" ON "cuentas_bancarias"("cvu");

-- CreateIndex
CREATE UNIQUE INDEX "cuentas_bancarias_alias_key" ON "cuentas_bancarias"("alias");

-- CreateIndex
CREATE INDEX "cuentas_bancarias_verificada_idx" ON "cuentas_bancarias"("verificada");

-- CreateIndex
CREATE INDEX "cuentas_bancarias_profesional_id_idx" ON "cuentas_bancarias"("profesional_id");

-- CreateIndex
CREATE INDEX "cuentas_bancarias_es_principal_idx" ON "cuentas_bancarias"("es_principal");

-- CreateIndex
CREATE INDEX "cuentas_bancarias_profesional_id_verificada_idx" ON "cuentas_bancarias"("profesional_id", "verificada");

-- CreateIndex
CREATE INDEX "cuentas_bancarias_creado_en_idx" ON "cuentas_bancarias"("creado_en");

-- CreateIndex
CREATE UNIQUE INDEX "disponibilidad_servicio_id_key" ON "disponibilidad"("servicio_id");

-- CreateIndex
CREATE INDEX "disponibilidad_esta_disponible_fecha_idx" ON "disponibilidad"("esta_disponible", "fecha");

-- CreateIndex
CREATE INDEX "disponibilidad_servicio_id_idx" ON "disponibilidad"("servicio_id");

-- CreateIndex
CREATE INDEX "disponibilidad_reservado_por_idx" ON "disponibilidad"("reservado_por");

-- CreateIndex
CREATE INDEX "disponibilidad_profesional_id_fecha_idx" ON "disponibilidad"("profesional_id", "fecha");

-- CreateIndex
CREATE INDEX "favoritos_profesional_id_idx" ON "favoritos"("profesional_id");

-- CreateIndex
CREATE INDEX "favoritos_cliente_id_idx" ON "favoritos"("cliente_id");

-- CreateIndex
CREATE UNIQUE INDEX "favoritos_cliente_id_profesional_id_key" ON "favoritos"("cliente_id", "profesional_id");

-- CreateIndex
CREATE INDEX "conversations_client_id_idx" ON "conversations"("client_id");

-- CreateIndex
CREATE INDEX "conversations_professional_id_idx" ON "conversations"("professional_id");

-- CreateIndex
CREATE INDEX "conversations_is_active_idx" ON "conversations"("is_active");

-- CreateIndex
CREATE INDEX "conversations_updated_at_idx" ON "conversations"("updated_at");

-- CreateIndex
CREATE INDEX "conversations_client_id_is_active_idx" ON "conversations"("client_id", "is_active");

-- CreateIndex
CREATE INDEX "conversations_professional_id_is_active_idx" ON "conversations"("professional_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "conversations_client_id_professional_id_key" ON "conversations"("client_id", "professional_id");

-- CreateIndex
CREATE INDEX "mensajes_created_at_idx" ON "mensajes"("created_at");

-- CreateIndex
CREATE INDEX "mensajes_conversation_id_idx" ON "mensajes"("conversation_id");

-- CreateIndex
CREATE INDEX "mensajes_sender_id_recipient_id_created_at_idx" ON "mensajes"("sender_id", "recipient_id", "created_at");

-- CreateIndex
CREATE INDEX "mensajes_recipient_id_created_at_idx" ON "mensajes"("recipient_id", "created_at");

-- CreateIndex
CREATE INDEX "mensajes_sender_id_created_at_idx" ON "mensajes"("sender_id", "created_at");

-- CreateIndex
CREATE INDEX "mensajes_status_idx" ON "mensajes"("status");

-- CreateIndex
CREATE INDEX "idx_notif_user" ON "notifications"("user_id");

-- CreateIndex
CREATE INDEX "idx_notif_status" ON "notifications"("status");

-- CreateIndex
CREATE INDEX "idx_notif_type" ON "notifications"("type");

-- CreateIndex
CREATE INDEX "idx_notif_priority" ON "notifications"("priority");

-- CreateIndex
CREATE INDEX "idx_notif_group" ON "notifications"("group_id");

-- CreateIndex
CREATE INDEX "notifications_created_at_idx" ON "notifications"("created_at");

-- CreateIndex
CREATE INDEX "notifications_user_id_status_idx" ON "notifications"("user_id", "status");

-- CreateIndex
CREATE INDEX "notifications_user_id_type_idx" ON "notifications"("user_id", "type");

-- CreateIndex
CREATE UNIQUE INDEX "pagos_servicio_id_key" ON "pagos"("servicio_id");

-- CreateIndex
CREATE UNIQUE INDEX "pagos_mercado_pago_id_key" ON "pagos"("mercado_pago_id");

-- CreateIndex
CREATE UNIQUE INDEX "pagos_mercado_pago_preference_id_key" ON "pagos"("mercado_pago_preference_id");

-- CreateIndex
CREATE INDEX "pagos_estado_idx" ON "pagos"("estado");

-- CreateIndex
CREATE INDEX "pagos_profesional_id_idx" ON "pagos"("profesional_id");

-- CreateIndex
CREATE INDEX "pagos_cliente_id_idx" ON "pagos"("cliente_id");

-- CreateIndex
CREATE INDEX "pagos_webhook_procesado_idx" ON "pagos"("webhook_procesado");

-- CreateIndex
CREATE INDEX "pagos_fecha_liberacion_programada_idx" ON "pagos"("fecha_liberacion_programada");

-- CreateIndex
CREATE INDEX "pagos_mercado_pago_preference_id_idx" ON "pagos"("mercado_pago_preference_id");

-- CreateIndex
CREATE INDEX "pagos_mercado_pago_id_idx" ON "pagos"("mercado_pago_id");

-- CreateIndex
CREATE INDEX "pagos_fecha_pago_idx" ON "pagos"("fecha_pago");

-- CreateIndex
CREATE INDEX "pagos_estado_fecha_liberacion_programada_idx" ON "pagos"("estado", "fecha_liberacion_programada");

-- CreateIndex
CREATE INDEX "pagos_profesional_id_estado_fecha_pago_idx" ON "pagos"("profesional_id", "estado", "fecha_pago");

-- CreateIndex
CREATE INDEX "pagos_cliente_id_estado_creado_en_idx" ON "pagos"("cliente_id", "estado", "creado_en");

-- CreateIndex
CREATE INDEX "pagos_referencia_externa_idx" ON "pagos"("referencia_externa");

-- CreateIndex
CREATE INDEX "pagos_creado_en_idx" ON "pagos"("creado_en");

-- CreateIndex
CREATE UNIQUE INDEX "perfiles_profesionales_matricula_key" ON "perfiles_profesionales"("matricula");

-- CreateIndex
CREATE INDEX "idx_professionals_last_update" ON "perfiles_profesionales"("last_profile_update");

-- CreateIndex
CREATE INDEX "idx_professionals_completion_score" ON "perfiles_profesionales"("profile_completion_score");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_esta_disponible_idx" ON "perfiles_profesionales"("esta_disponible");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_tipo_tarifa_idx" ON "perfiles_profesionales"("tipo_tarifa");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_especialidad_zona_cobertura_califica_idx" ON "perfiles_profesionales"("especialidad", "zona_cobertura", "calificacion_promedio");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_latitud_longitud_idx" ON "perfiles_profesionales"("latitud", "longitud");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_calificacion_promedio_idx" ON "perfiles_profesionales"("calificacion_promedio");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_zona_cobertura_idx" ON "perfiles_profesionales"("zona_cobertura");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_especialidad_idx" ON "perfiles_profesionales"("especialidad");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_matricula_idx" ON "perfiles_profesionales"("matricula");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_matricula_zona_cobertura_idx" ON "perfiles_profesionales"("matricula", "zona_cobertura");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_estado_verificacion_calificacion_pro_idx" ON "perfiles_profesionales"("estado_verificacion", "calificacion_promedio");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_especialidad_estado_verificacion_idx" ON "perfiles_profesionales"("especialidad", "estado_verificacion");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_esta_disponible_calificacion_promedi_idx" ON "perfiles_profesionales"("esta_disponible", "calificacion_promedio");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_zona_cobertura_especialidad_idx" ON "perfiles_profesionales"("zona_cobertura", "especialidad");

-- CreateIndex
CREATE INDEX "idx_professional_specialties_specialty" ON "professional_specialties"("specialty_id");

-- CreateIndex
CREATE INDEX "idx_professional_specialties_professional" ON "professional_specialties"("professional_id");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_expires_at_idx" ON "refresh_tokens"("expires_at");

-- CreateIndex
CREATE INDEX "refresh_tokens_token_hash_idx" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE INDEX "refresh_tokens_device_id_idx" ON "refresh_tokens"("device_id");

-- CreateIndex
CREATE UNIQUE INDEX "resenas_servicio_id_key" ON "resenas"("servicio_id");

-- CreateIndex
CREATE INDEX "resenas_servicio_id_idx" ON "resenas"("servicio_id");

-- CreateIndex
CREATE INDEX "retiros_fecha_solicitud_idx" ON "retiros"("fecha_solicitud");

-- CreateIndex
CREATE INDEX "retiros_estado_idx" ON "retiros"("estado");

-- CreateIndex
CREATE INDEX "retiros_profesional_id_idx" ON "retiros"("profesional_id");

-- CreateIndex
CREATE INDEX "retiros_estado_fecha_solicitud_idx" ON "retiros"("estado", "fecha_solicitud");

-- CreateIndex
CREATE INDEX "retiros_profesional_id_estado_fecha_solicitud_idx" ON "retiros"("profesional_id", "estado", "fecha_solicitud");

-- CreateIndex
CREATE INDEX "retiros_procesado_por_idx" ON "retiros"("procesado_por");

-- CreateIndex
CREATE INDEX "retiros_referencia_bancaria_idx" ON "retiros"("referencia_bancaria");

-- CreateIndex
CREATE INDEX "servicios_profesional_id_fecha_agendada_idx" ON "servicios"("profesional_id", "fecha_agendada");

-- CreateIndex
CREATE INDEX "servicios_cliente_id_fecha_agendada_idx" ON "servicios"("cliente_id", "fecha_agendada");

-- CreateIndex
CREATE INDEX "servicios_fecha_agendada_idx" ON "servicios"("fecha_agendada");

-- CreateIndex
CREATE INDEX "servicios_es_urgente_estado_idx" ON "servicios"("es_urgente", "estado");

-- CreateIndex
CREATE INDEX "servicios_estado_creado_en_idx" ON "servicios"("estado", "creado_en");

-- CreateIndex
CREATE INDEX "servicios_profesional_id_estado_idx" ON "servicios"("profesional_id", "estado");

-- CreateIndex
CREATE INDEX "servicios_cliente_id_estado_idx" ON "servicios"("cliente_id", "estado");

-- CreateIndex
CREATE INDEX "servicios_es_urgente_idx" ON "servicios"("es_urgente");

-- CreateIndex
CREATE INDEX "servicios_creado_en_idx" ON "servicios"("creado_en");

-- CreateIndex
CREATE INDEX "servicios_estado_idx" ON "servicios"("estado");

-- CreateIndex
CREATE INDEX "servicios_profesional_id_idx" ON "servicios"("profesional_id");

-- CreateIndex
CREATE INDEX "servicios_cliente_id_idx" ON "servicios"("cliente_id");

-- CreateIndex
CREATE INDEX "servicios_recurrrentes_frecuencia_idx" ON "servicios_recurrrentes"("frecuencia");

-- CreateIndex
CREATE INDEX "servicios_recurrrentes_fecha_inicio_idx" ON "servicios_recurrrentes"("fecha_inicio");

-- CreateIndex
CREATE INDEX "servicios_recurrrentes_activo_idx" ON "servicios_recurrrentes"("activo");

-- CreateIndex
CREATE INDEX "servicios_recurrrentes_profesional_id_idx" ON "servicios_recurrrentes"("profesional_id");

-- CreateIndex
CREATE INDEX "servicios_recurrrentes_cliente_id_idx" ON "servicios_recurrrentes"("cliente_id");

-- CreateIndex
CREATE UNIQUE INDEX "specialties_name_key" ON "specialties"("name");

-- CreateIndex
CREATE INDEX "idx_specialties_active" ON "specialties"("is_active");

-- CreateIndex
CREATE INDEX "idx_specialties_category" ON "specialties"("category");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_dni_key" ON "usuarios"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_token_verificacion_key" ON "usuarios"("token_verificacion");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_google_id_key" ON "usuarios"("google_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_facebook_id_key" ON "usuarios"("facebook_id");

-- CreateIndex
CREATE INDEX "usuarios_sms_enabled_idx" ON "usuarios"("sms_enabled");

-- CreateIndex
CREATE INDEX "usuarios_telefono_idx" ON "usuarios"("telefono");

-- CreateIndex
CREATE INDEX "usuarios_esta_verificado_idx" ON "usuarios"("esta_verificado");

-- CreateIndex
CREATE INDEX "usuarios_rol_idx" ON "usuarios"("rol");

-- CreateIndex
CREATE INDEX "usuarios_dni_idx" ON "usuarios"("dni");

-- CreateIndex
CREATE INDEX "usuarios_dni_rol_idx" ON "usuarios"("dni", "rol");

-- CreateIndex
CREATE INDEX "usuarios_dni_esta_verificado_idx" ON "usuarios"("dni", "esta_verificado");

-- CreateIndex
CREATE UNIQUE INDEX "verification_requests_usuario_id_key" ON "verification_requests"("usuario_id");

-- CreateIndex
CREATE INDEX "identity_verification_user_id_idx" ON "identity_verification"("user_id");

-- CreateIndex
CREATE INDEX "identity_verification_status_idx" ON "identity_verification"("status");

-- CreateIndex
CREATE INDEX "identity_verification_created_at_idx" ON "identity_verification"("created_at");

-- CreateIndex
CREATE INDEX "identity_verification_biometric_verified_idx" ON "identity_verification"("biometric_verified");

-- CreateIndex
CREATE INDEX "professional_reputation_ranking_score_idx" ON "professional_reputation"("ranking_score");

-- CreateIndex
CREATE INDEX "professional_reputation_updated_at_idx" ON "professional_reputation"("updated_at");

-- CreateIndex
CREATE INDEX "professional_reputation_score_locked_idx" ON "professional_reputation"("score_locked");

-- CreateIndex
CREATE INDEX "reputation_history_user_id_idx" ON "reputation_history"("user_id");

-- CreateIndex
CREATE INDEX "reputation_history_event_type_idx" ON "reputation_history"("event_type");

-- CreateIndex
CREATE INDEX "reputation_history_created_at_idx" ON "reputation_history"("created_at");

-- CreateIndex
CREATE INDEX "audit_log_user_id_idx" ON "audit_log"("user_id");

-- CreateIndex
CREATE INDEX "audit_log_action_idx" ON "audit_log"("action");

-- CreateIndex
CREATE INDEX "audit_log_resource_idx" ON "audit_log"("resource");

-- CreateIndex
CREATE INDEX "audit_log_created_at_idx" ON "audit_log"("created_at");

-- CreateIndex
CREATE INDEX "audit_log_resource_resource_id_idx" ON "audit_log"("resource", "resource_id");

-- CreateIndex
CREATE INDEX "professionals_availability_professional_id_idx" ON "professionals_availability"("professional_id");

-- CreateIndex
CREATE INDEX "professionals_availability_start_datetime_idx" ON "professionals_availability"("start_datetime");

-- CreateIndex
CREATE INDEX "professionals_availability_end_datetime_idx" ON "professionals_availability"("end_datetime");

-- CreateIndex
CREATE INDEX "professionals_availability_recurrence_type_idx" ON "professionals_availability"("recurrence_type");

-- CreateIndex
CREATE INDEX "appointments_professional_id_idx" ON "appointments"("professional_id");

-- CreateIndex
CREATE INDEX "appointments_client_id_idx" ON "appointments"("client_id");

-- CreateIndex
CREATE INDEX "appointments_service_id_idx" ON "appointments"("service_id");

-- CreateIndex
CREATE INDEX "appointments_start_datetime_idx" ON "appointments"("start_datetime");

-- CreateIndex
CREATE INDEX "appointments_end_datetime_idx" ON "appointments"("end_datetime");

-- CreateIndex
CREATE INDEX "appointments_status_idx" ON "appointments"("status");

-- CreateIndex
CREATE INDEX "appointments_created_at_idx" ON "appointments"("created_at");

-- CreateIndex
CREATE INDEX "blocked_slots_professional_id_idx" ON "blocked_slots"("professional_id");

-- CreateIndex
CREATE INDEX "blocked_slots_start_datetime_idx" ON "blocked_slots"("start_datetime");

-- CreateIndex
CREATE INDEX "blocked_slots_end_datetime_idx" ON "blocked_slots"("end_datetime");

-- CreateIndex
CREATE INDEX "calendar_sync_professional_id_idx" ON "calendar_sync"("professional_id");

-- CreateIndex
CREATE INDEX "calendar_sync_provider_idx" ON "calendar_sync"("provider");

-- CreateIndex
CREATE INDEX "calendar_sync_sync_enabled_idx" ON "calendar_sync"("sync_enabled");

-- CreateIndex
CREATE UNIQUE INDEX "calendar_sync_professional_id_provider_key" ON "calendar_sync"("professional_id", "provider");

-- CreateIndex
CREATE INDEX "eventos_pagos_pago_id_tipo_evento_idx" ON "eventos_pagos"("pago_id", "tipo_evento");

-- CreateIndex
CREATE INDEX "eventos_pagos_procesado_idx" ON "eventos_pagos"("procesado");

-- CreateIndex
CREATE INDEX "eventos_pagos_creado_en_idx" ON "eventos_pagos"("creado_en");

-- CreateIndex
CREATE INDEX "eventos_pagos_pago_id_procesado_creado_en_idx" ON "eventos_pagos"("pago_id", "procesado", "creado_en");

-- CreateIndex
CREATE INDEX "disputas_pagos_pago_id_idx" ON "disputas_pagos"("pago_id");

-- CreateIndex
CREATE INDEX "disputas_pagos_usuario_id_idx" ON "disputas_pagos"("usuario_id");

-- CreateIndex
CREATE INDEX "disputas_pagos_estado_idx" ON "disputas_pagos"("estado");

-- CreateIndex
CREATE INDEX "disputas_pagos_fecha_apertura_idx" ON "disputas_pagos"("fecha_apertura");

-- CreateIndex
CREATE INDEX "disputas_pagos_tipo_idx" ON "disputas_pagos"("tipo");

-- CreateIndex
CREATE INDEX "disputas_pagos_estado_fecha_apertura_idx" ON "disputas_pagos"("estado", "fecha_apertura");

-- CreateIndex
CREATE INDEX "disputas_pagos_resuelto_por_idx" ON "disputas_pagos"("resuelto_por");

-- CreateIndex
CREATE INDEX "BudgetRequest_clientId_idx" ON "BudgetRequest"("clientId");

-- CreateIndex
CREATE INDEX "BudgetRequest_status_idx" ON "BudgetRequest"("status");

-- CreateIndex
CREATE INDEX "BudgetRequest_category_idx" ON "BudgetRequest"("category");

-- CreateIndex
CREATE INDEX "BudgetRequest_createdAt_idx" ON "BudgetRequest"("createdAt");

-- CreateIndex
CREATE INDEX "BudgetRequestProfessional_requestId_idx" ON "BudgetRequestProfessional"("requestId");

-- CreateIndex
CREATE INDEX "BudgetRequestProfessional_professionalId_idx" ON "BudgetRequestProfessional"("professionalId");

-- CreateIndex
CREATE INDEX "BudgetRequestProfessional_status_idx" ON "BudgetRequestProfessional"("status");

-- CreateIndex
CREATE INDEX "BudgetRequestProfessional_expiresAt_idx" ON "BudgetRequestProfessional"("expiresAt");

-- CreateIndex
CREATE INDEX "BudgetRequestProfessional_responded_idx" ON "BudgetRequestProfessional"("responded");

-- CreateIndex
CREATE UNIQUE INDEX "BudgetRequestProfessional_requestId_professionalId_key" ON "BudgetRequestProfessional"("requestId", "professionalId");

-- CreateIndex
CREATE INDEX "BudgetOffer_requestId_idx" ON "BudgetOffer"("requestId");

-- CreateIndex
CREATE INDEX "BudgetOffer_professionalId_idx" ON "BudgetOffer"("professionalId");

-- CreateIndex
CREATE INDEX "BudgetOffer_price_idx" ON "BudgetOffer"("price");

-- CreateIndex
CREATE INDEX "BudgetOffer_createdAt_idx" ON "BudgetOffer"("createdAt");

-- CreateIndex
CREATE INDEX "BudgetOffer_offerStatus_idx" ON "BudgetOffer"("offerStatus");

-- CreateIndex
CREATE INDEX "BudgetOffer_isSelected_idx" ON "BudgetOffer"("isSelected");

-- CreateIndex
CREATE UNIQUE INDEX "BudgetOffer_requestId_professionalId_key" ON "BudgetOffer"("requestId", "professionalId");

-- CreateIndex
CREATE INDEX "comisiones_historial_pago_id_idx" ON "comisiones_historial"("pago_id");

-- CreateIndex
CREATE INDEX "comisiones_historial_retiro_id_idx" ON "comisiones_historial"("retiro_id");

-- CreateIndex
CREATE INDEX "comisiones_historial_servicio_id_idx" ON "comisiones_historial"("servicio_id");

-- CreateIndex
CREATE INDEX "comisiones_historial_tipo_idx" ON "comisiones_historial"("tipo");

-- CreateIndex
CREATE INDEX "comisiones_historial_evento_idx" ON "comisiones_historial"("evento");

-- CreateIndex
CREATE INDEX "comisiones_historial_creado_en_idx" ON "comisiones_historial"("creado_en");

-- CreateIndex
CREATE INDEX "comisiones_historial_tipo_evento_creado_en_idx" ON "comisiones_historial"("tipo", "evento", "creado_en");

-- CreateIndex
CREATE INDEX "comisiones_historial_aplicado_por_idx" ON "comisiones_historial"("aplicado_por");

-- CreateIndex
CREATE INDEX "comisiones_historial_aprobado_por_idx" ON "comisiones_historial"("aprobado_por");

-- CreateIndex
CREATE UNIQUE INDEX "commission_settings_nombre_key" ON "commission_settings"("nombre");

-- CreateIndex
CREATE INDEX "commission_settings_activo_idx" ON "commission_settings"("activo");

-- CreateIndex
CREATE INDEX "commission_settings_tipo_idx" ON "commission_settings"("tipo");

-- CreateIndex
CREATE INDEX "commission_settings_fecha_inicio_idx" ON "commission_settings"("fecha_inicio");

-- CreateIndex
CREATE INDEX "commission_settings_tipo_activo_fecha_inicio_idx" ON "commission_settings"("tipo", "activo", "fecha_inicio");

-- CreateIndex
CREATE INDEX "commission_settings_creado_por_idx" ON "commission_settings"("creado_por");

-- CreateIndex
CREATE INDEX "commission_settings_aprobado_por_idx" ON "commission_settings"("aprobado_por");

-- CreateIndex
CREATE INDEX "idx_urgent_status" ON "urgent_requests"("status");

-- CreateIndex
CREATE INDEX "urgent_requests_created_at_idx" ON "urgent_requests"("created_at");

-- CreateIndex
CREATE INDEX "urgent_requests_client_id_idx" ON "urgent_requests"("client_id");

-- CreateIndex
CREATE INDEX "urgent_requests_latitude_longitude_idx" ON "urgent_requests"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "urgent_requests_assigned_professional_id_idx" ON "urgent_requests"("assigned_professional_id");

-- CreateIndex
CREATE INDEX "urgent_requests_status_created_at_idx" ON "urgent_requests"("status", "created_at");

-- CreateIndex
CREATE INDEX "urgent_requests_status_assigned_professional_id_idx" ON "urgent_requests"("status", "assigned_professional_id");

-- CreateIndex
CREATE INDEX "urgent_requests_client_id_status_idx" ON "urgent_requests"("client_id", "status");

-- CreateIndex
CREATE INDEX "urgent_request_candidates_urgent_request_id_idx" ON "urgent_request_candidates"("urgent_request_id");

-- CreateIndex
CREATE INDEX "urgent_request_candidates_professional_id_idx" ON "urgent_request_candidates"("professional_id");

-- CreateIndex
CREATE INDEX "idx_urgent_candidate_distance" ON "urgent_request_candidates"("distance_km");

-- CreateIndex
CREATE INDEX "urgent_request_candidates_responded_idx" ON "urgent_request_candidates"("responded");

-- CreateIndex
CREATE INDEX "urgent_request_candidates_accepted_idx" ON "urgent_request_candidates"("accepted");

-- CreateIndex
CREATE INDEX "urgent_assignments_urgent_request_id_idx" ON "urgent_assignments"("urgent_request_id");

-- CreateIndex
CREATE INDEX "urgent_assignments_professional_id_idx" ON "urgent_assignments"("professional_id");

-- CreateIndex
CREATE INDEX "urgent_assignments_status_idx" ON "urgent_assignments"("status");

-- CreateIndex
CREATE INDEX "urgent_assignments_assigned_at_idx" ON "urgent_assignments"("assigned_at");

-- CreateIndex
CREATE INDEX "urgent_pricing_rules_service_category_idx" ON "urgent_pricing_rules"("service_category");

-- CreateIndex
CREATE INDEX "urgent_pricing_rules_updated_at_idx" ON "urgent_pricing_rules"("updated_at");

-- CreateIndex
CREATE INDEX "urgent_rejections_urgent_request_id_idx" ON "urgent_rejections"("urgent_request_id");

-- CreateIndex
CREATE INDEX "urgent_rejections_professional_id_idx" ON "urgent_rejections"("professional_id");

-- CreateIndex
CREATE INDEX "urgent_rejections_rejected_at_idx" ON "urgent_rejections"("rejected_at");

-- CreateIndex
CREATE INDEX "urgent_tracking_urgent_request_id_idx" ON "urgent_tracking"("urgent_request_id");

-- CreateIndex
CREATE INDEX "urgent_tracking_changed_at_idx" ON "urgent_tracking"("changed_at");

-- CreateIndex
CREATE INDEX "urgent_tracking_new_status_idx" ON "urgent_tracking"("new_status");

-- CreateIndex
CREATE INDEX "urgent_tracking_urgent_request_id_changed_at_idx" ON "urgent_tracking"("urgent_request_id", "changed_at");

-- CreateIndex
CREATE INDEX "idx_preference_user" ON "notification_preferences"("user_id");

-- CreateIndex
CREATE INDEX "notification_preferences_notification_type_idx" ON "notification_preferences"("notification_type");

-- CreateIndex
CREATE INDEX "notification_preferences_marketing_enabled_idx" ON "notification_preferences"("marketing_enabled");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preferences_user_id_notification_type_key" ON "notification_preferences"("user_id", "notification_type");

-- CreateIndex
CREATE INDEX "notification_queue_notification_id_idx" ON "notification_queue"("notification_id");

-- CreateIndex
CREATE INDEX "notification_queue_scheduled_at_idx" ON "notification_queue"("scheduled_at");

-- CreateIndex
CREATE INDEX "notification_queue_created_at_idx" ON "notification_queue"("created_at");

-- CreateIndex
CREATE INDEX "notification_groups_name_idx" ON "notification_groups"("name");

-- CreateIndex
CREATE INDEX "notification_analytics_notification_id_idx" ON "notification_analytics"("notification_id");

-- CreateIndex
CREATE INDEX "notification_analytics_event_type_idx" ON "notification_analytics"("event_type");

-- CreateIndex
CREATE INDEX "notification_analytics_created_at_idx" ON "notification_analytics"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_token_jwt_key" ON "admin_users"("token_jwt");

-- CreateIndex
CREATE INDEX "admin_users_email_idx" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "admin_users_esta_activo_idx" ON "admin_users"("esta_activo");

-- CreateIndex
CREATE INDEX "admin_users_rol_idx" ON "admin_users"("rol");

-- CreateIndex
CREATE UNIQUE INDEX "admin_profile_user_id_key" ON "admin_profile"("user_id");

-- CreateIndex
CREATE INDEX "admin_profile_role_idx" ON "admin_profile"("role");

-- CreateIndex
CREATE INDEX "admin_profile_is_active_idx" ON "admin_profile"("is_active");

-- CreateIndex
CREATE INDEX "admin_audit_log_admin_id_idx" ON "admin_audit_log"("admin_id");

-- CreateIndex
CREATE INDEX "admin_audit_log_action_idx" ON "admin_audit_log"("action");

-- CreateIndex
CREATE INDEX "admin_audit_log_target_type_idx" ON "admin_audit_log"("target_type");

-- CreateIndex
CREATE INDEX "admin_audit_log_created_at_idx" ON "admin_audit_log"("created_at");

-- CreateIndex
CREATE INDEX "moderation_reports_status_idx" ON "moderation_reports"("status");

-- CreateIndex
CREATE INDEX "moderation_reports_priority_idx" ON "moderation_reports"("priority");

-- CreateIndex
CREATE INDEX "moderation_reports_target_type_idx" ON "moderation_reports"("target_type");

-- CreateIndex
CREATE INDEX "moderation_reports_assigned_to_idx" ON "moderation_reports"("assigned_to");

-- CreateIndex
CREATE INDEX "moderation_reports_created_at_idx" ON "moderation_reports"("created_at");

-- CreateIndex
CREATE INDEX "certifications_professional_id_idx" ON "certifications"("professional_id");

-- CreateIndex
CREATE INDEX "experiences_professional_id_idx" ON "experiences"("professional_id");

-- CreateIndex
CREATE INDEX "experiences_start_date_idx" ON "experiences"("start_date");

-- CreateIndex
CREATE INDEX "portfolio_photos_professional_id_idx" ON "portfolio_photos"("professional_id");

-- CreateIndex
CREATE INDEX "portfolio_photos_is_featured_idx" ON "portfolio_photos"("is_featured");

-- CreateIndex
CREATE INDEX "settings_category_idx" ON "settings"("category");

-- CreateIndex
CREATE INDEX "settings_is_public_idx" ON "settings"("is_public");

-- CreateIndex
CREATE INDEX "typing_indicators_conversation_id_idx" ON "typing_indicators"("conversation_id");

-- CreateIndex
CREATE INDEX "typing_indicators_user_id_idx" ON "typing_indicators"("user_id");

-- CreateIndex
CREATE INDEX "typing_indicators_is_typing_idx" ON "typing_indicators"("is_typing");

-- CreateIndex
CREATE INDEX "typing_indicators_updated_at_idx" ON "typing_indicators"("updated_at");

-- CreateIndex
CREATE UNIQUE INDEX "typing_indicators_conversation_id_user_id_key" ON "typing_indicators"("conversation_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "csrf_tokens_token_key" ON "csrf_tokens"("token");

-- CreateIndex
CREATE INDEX "csrf_tokens_expires_at_idx" ON "csrf_tokens"("expires_at");

-- AddForeignKey
ALTER TABLE "cotizacion_respuestas" ADD CONSTRAINT "cotizacion_respuestas_cotizacion_id_fkey" FOREIGN KEY ("cotizacion_id") REFERENCES "cotizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cotizacion_respuestas" ADD CONSTRAINT "cotizacion_respuestas_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cotizaciones" ADD CONSTRAINT "cotizaciones_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cuentas_bancarias" ADD CONSTRAINT "cuentas_bancarias_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidad" ADD CONSTRAINT "disponibilidad_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidad" ADD CONSTRAINT "disponibilidad_reservado_por_fkey" FOREIGN KEY ("reservado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidad" ADD CONSTRAINT "disponibilidad_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "servicios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favoritos" ADD CONSTRAINT "favoritos_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favoritos" ADD CONSTRAINT "favoritos_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logros_usuario" ADD CONSTRAINT "logros_usuario_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logros_usuario" ADD CONSTRAINT "logros_usuario_logro_id_fkey" FOREIGN KEY ("logro_id") REFERENCES "logros"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perfiles_profesionales" ADD CONSTRAINT "perfiles_profesionales_coverage_zone_id_fkey" FOREIGN KEY ("coverage_zone_id") REFERENCES "coverage_zones"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "perfiles_profesionales" ADD CONSTRAINT "perfiles_profesionales_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "professional_specialties" ADD CONSTRAINT "professional_specialties_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "perfiles_profesionales"("usuario_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "professional_specialties" ADD CONSTRAINT "professional_specialties_specialty_id_fkey" FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resenas" ADD CONSTRAINT "resenas_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resenas" ADD CONSTRAINT "resenas_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "retiros" ADD CONSTRAINT "retiros_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "retiros" ADD CONSTRAINT "retiros_cuenta_id_fkey" FOREIGN KEY ("cuenta_id") REFERENCES "cuentas_bancarias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "servicios" ADD CONSTRAINT "servicios_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "servicios" ADD CONSTRAINT "servicios_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "servicios" ADD CONSTRAINT "servicios_servicio_recurrente_id_fkey" FOREIGN KEY ("servicio_recurrente_id") REFERENCES "servicios_recurrrentes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "servicios_recurrrentes" ADD CONSTRAINT "servicios_recurrrentes_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "servicios_recurrrentes" ADD CONSTRAINT "servicios_recurrrentes_profesional_id_fkey" FOREIGN KEY ("profesional_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity_verification" ADD CONSTRAINT "identity_verification_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identity_verification" ADD CONSTRAINT "identity_verification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "professional_reputation" ADD CONSTRAINT "professional_reputation_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reputation_history" ADD CONSTRAINT "reputation_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "professionals_availability" ADD CONSTRAINT "professionals_availability_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "servicios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocked_slots" ADD CONSTRAINT "blocked_slots_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocked_slots" ADD CONSTRAINT "blocked_slots_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_sync" ADD CONSTRAINT "calendar_sync_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos_pagos" ADD CONSTRAINT "eventos_pagos_pago_id_fkey" FOREIGN KEY ("pago_id") REFERENCES "pagos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputas_pagos" ADD CONSTRAINT "disputas_pagos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputas_pagos" ADD CONSTRAINT "disputas_pagos_pago_id_fkey" FOREIGN KEY ("pago_id") REFERENCES "pagos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetRequest" ADD CONSTRAINT "BudgetRequest_selectedOfferId_fkey" FOREIGN KEY ("selectedOfferId") REFERENCES "BudgetOffer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetRequest" ADD CONSTRAINT "BudgetRequest_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetRequestProfessional" ADD CONSTRAINT "BudgetRequestProfessional_professionalId_fkey" FOREIGN KEY ("professionalId") REFERENCES "perfiles_profesionales"("usuario_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetRequestProfessional" ADD CONSTRAINT "BudgetRequestProfessional_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "BudgetRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetOffer" ADD CONSTRAINT "BudgetOffer_professionalId_fkey" FOREIGN KEY ("professionalId") REFERENCES "perfiles_profesionales"("usuario_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetOffer" ADD CONSTRAINT "BudgetOffer_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "BudgetRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comisiones_historial" ADD CONSTRAINT "comisiones_historial_pago_id_fkey" FOREIGN KEY ("pago_id") REFERENCES "pagos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comisiones_historial" ADD CONSTRAINT "comisiones_historial_retiro_id_fkey" FOREIGN KEY ("retiro_id") REFERENCES "retiros"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comisiones_historial" ADD CONSTRAINT "comisiones_historial_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "servicios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_requests" ADD CONSTRAINT "urgent_requests_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "servicios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_requests" ADD CONSTRAINT "urgent_requests_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_request_candidates" ADD CONSTRAINT "urgent_request_candidates_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_request_candidates" ADD CONSTRAINT "urgent_request_candidates_urgent_request_id_fkey" FOREIGN KEY ("urgent_request_id") REFERENCES "urgent_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_assignments" ADD CONSTRAINT "urgent_assignments_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_assignments" ADD CONSTRAINT "urgent_assignments_urgent_request_id_fkey" FOREIGN KEY ("urgent_request_id") REFERENCES "urgent_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_rejections" ADD CONSTRAINT "urgent_rejections_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_rejections" ADD CONSTRAINT "urgent_rejections_urgent_request_id_fkey" FOREIGN KEY ("urgent_request_id") REFERENCES "urgent_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "urgent_tracking" ADD CONSTRAINT "urgent_tracking_urgent_request_id_fkey" FOREIGN KEY ("urgent_request_id") REFERENCES "urgent_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_queue" ADD CONSTRAINT "notification_queue_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_analytics" ADD CONSTRAINT "notification_analytics_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_profile" ADD CONSTRAINT "admin_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_audit_log" ADD CONSTRAINT "admin_audit_log_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_audit_log" ADD CONSTRAINT "admin_audit_log_admin_user_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admin_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moderation_reports" ADD CONSTRAINT "moderation_reports_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moderation_reports" ADD CONSTRAINT "moderation_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "perfiles_profesionales"("usuario_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "perfiles_profesionales"("usuario_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_photos" ADD CONSTRAINT "portfolio_photos_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "perfiles_profesionales"("usuario_id") ON DELETE CASCADE ON UPDATE CASCADE;
