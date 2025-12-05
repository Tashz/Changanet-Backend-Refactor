/*
  Warnings:

  - You are about to drop the column `respondido_en` on the `cotizacion_respuestas` table. All the data in the column will be lost.
  - The `estado` column on the `cotizacion_respuestas` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `fotos_urls` on the `cotizaciones` table. All the data in the column will be lost.
  - You are about to drop the column `profesionales_solicitados` on the `cotizaciones` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `logros` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `logros` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `logros_usuario` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `logros_usuario` table. All the data in the column will be lost.
  - You are about to drop the column `conversation_id` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `created_at` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `image_url` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `message` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `read_at` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_id` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `sender_id` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `mensajes` table. All the data in the column will be lost.
  - You are about to drop the column `actualizado_en` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `actualizado_por` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `creado_por` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `datos_adicionales` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `fecha_expiracion_preference` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `fecha_liberacion_programada` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `intentos_webhook` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `max_intentos_webhook` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `metadata` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `monto_procesamiento` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `notas_admin` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `referencia_externa` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `ultimo_webhook_procesado_en` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `version` on the `pagos` table. All the data in the column will be lost.
  - You are about to drop the column `webhook_procesado` on the `pagos` table. All the data in the column will be lost.
  - The `estado` column on the `pagos` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `coverage_zone_id` on the `perfiles_profesionales` table. All the data in the column will be lost.
  - You are about to drop the column `last_profile_update` on the `perfiles_profesionales` table. All the data in the column will be lost.
  - You are about to drop the column `matricula` on the `perfiles_profesionales` table. All the data in the column will be lost.
  - You are about to drop the column `profile_completion_score` on the `perfiles_profesionales` table. All the data in the column will be lost.
  - You are about to drop the column `profile_views_count` on the `perfiles_profesionales` table. All the data in the column will be lost.
  - The `estado` column on the `servicios` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `activo` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `actualizado_en` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `creado_en` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `descuento_recurrencia` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `dia_mes` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `dia_semana` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `duracion_horas` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `fecha_fin` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `hora_inicio` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `tarifa_base` on the `servicios_recurrrentes` table. All the data in the column will be lost.
  - You are about to drop the column `bloqueado_hasta` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `dni` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `facebook_id` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `failed_login_attempts` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `revisado_en` on the `verification_requests` table. All the data in the column will be lost.
  - You are about to drop the column `revisado_por` on the `verification_requests` table. All the data in the column will be lost.
  - You are about to drop the `BudgetOffer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `BudgetRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `BudgetRequestProfessional` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `admin_audit_log` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `admin_profile` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `admin_users` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `appointments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `audit_log` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `blocked_slots` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `calendar_sync` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `certifications` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `comisiones_historial` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `commission_settings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `conversations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `coverage_zones` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `csrf_tokens` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `cuentas_bancarias` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `disputas_pagos` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `eventos_pagos` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `experiences` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `identity_verification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `moderation_reports` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notification_analytics` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notification_groups` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notification_preferences` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notification_queue` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notifications` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `portfolio_photos` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `professional_reputation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `professional_specialties` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `professionals_availability` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `refresh_tokens` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `reputation_history` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `retiros` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `settings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `specialties` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `typing_indicators` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `urgent_assignments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `urgent_pricing_rules` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `urgent_rejections` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `urgent_request_candidates` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `urgent_requests` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `urgent_tracking` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[usuario_id,logro_id]` on the table `logros_usuario` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `icono` to the `logros` table without a default value. This is not possible if the table is not empty.
  - Added the required column `usuario_id` to the `logros_usuario` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contenido` to the `mensajes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `destinatario_id` to the `mensajes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `remitente_id` to the `mensajes` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "EstadoServicio" AS ENUM ('PENDIENTE', 'AGENDADO', 'COMPLETADO', 'PAGADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "EstadoCotizacion" AS ENUM ('PENDIENTE', 'ACEPTADO', 'RECHAZADO');

-- CreateEnum
CREATE TYPE "EstadoPago" AS ENUM ('pendiente', 'aprobado', 'liberado', 'reembolsado');

-- DropForeignKey
ALTER TABLE "public"."BudgetOffer" DROP CONSTRAINT "BudgetOffer_professionalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BudgetOffer" DROP CONSTRAINT "BudgetOffer_requestId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BudgetRequest" DROP CONSTRAINT "BudgetRequest_clientId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BudgetRequest" DROP CONSTRAINT "BudgetRequest_selectedOfferId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BudgetRequestProfessional" DROP CONSTRAINT "BudgetRequestProfessional_professionalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BudgetRequestProfessional" DROP CONSTRAINT "BudgetRequestProfessional_requestId_fkey";

-- DropForeignKey
ALTER TABLE "public"."admin_audit_log" DROP CONSTRAINT "admin_audit_log_admin_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."admin_audit_log" DROP CONSTRAINT "admin_audit_log_admin_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."admin_profile" DROP CONSTRAINT "admin_profile_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."appointments" DROP CONSTRAINT "appointments_client_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."appointments" DROP CONSTRAINT "appointments_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."appointments" DROP CONSTRAINT "appointments_service_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."audit_log" DROP CONSTRAINT "audit_log_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."blocked_slots" DROP CONSTRAINT "blocked_slots_created_by_fkey";

-- DropForeignKey
ALTER TABLE "public"."blocked_slots" DROP CONSTRAINT "blocked_slots_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."calendar_sync" DROP CONSTRAINT "calendar_sync_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."certifications" DROP CONSTRAINT "certifications_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."comisiones_historial" DROP CONSTRAINT "comisiones_historial_pago_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."comisiones_historial" DROP CONSTRAINT "comisiones_historial_retiro_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."comisiones_historial" DROP CONSTRAINT "comisiones_historial_servicio_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."conversations" DROP CONSTRAINT "conversations_client_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."conversations" DROP CONSTRAINT "conversations_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."cuentas_bancarias" DROP CONSTRAINT "cuentas_bancarias_profesional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."disputas_pagos" DROP CONSTRAINT "disputas_pagos_pago_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."disputas_pagos" DROP CONSTRAINT "disputas_pagos_usuario_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."eventos_pagos" DROP CONSTRAINT "eventos_pagos_pago_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."experiences" DROP CONSTRAINT "experiences_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."identity_verification" DROP CONSTRAINT "identity_verification_reviewed_by_fkey";

-- DropForeignKey
ALTER TABLE "public"."identity_verification" DROP CONSTRAINT "identity_verification_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."logros_usuario" DROP CONSTRAINT "logros_usuario_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."mensajes" DROP CONSTRAINT "mensajes_conversation_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."mensajes" DROP CONSTRAINT "mensajes_recipient_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."mensajes" DROP CONSTRAINT "mensajes_sender_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."moderation_reports" DROP CONSTRAINT "moderation_reports_assigned_to_fkey";

-- DropForeignKey
ALTER TABLE "public"."moderation_reports" DROP CONSTRAINT "moderation_reports_reporter_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notification_analytics" DROP CONSTRAINT "notification_analytics_notification_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notification_preferences" DROP CONSTRAINT "notification_preferences_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notification_queue" DROP CONSTRAINT "notification_queue_notification_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notifications" DROP CONSTRAINT "notifications_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."perfiles_profesionales" DROP CONSTRAINT "perfiles_profesionales_coverage_zone_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."portfolio_photos" DROP CONSTRAINT "portfolio_photos_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."professional_reputation" DROP CONSTRAINT "professional_reputation_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."professional_specialties" DROP CONSTRAINT "professional_specialties_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."professional_specialties" DROP CONSTRAINT "professional_specialties_specialty_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."professionals_availability" DROP CONSTRAINT "professionals_availability_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."refresh_tokens" DROP CONSTRAINT "refresh_tokens_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."reputation_history" DROP CONSTRAINT "reputation_history_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."retiros" DROP CONSTRAINT "retiros_cuenta_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."retiros" DROP CONSTRAINT "retiros_profesional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_assignments" DROP CONSTRAINT "urgent_assignments_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_assignments" DROP CONSTRAINT "urgent_assignments_urgent_request_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_rejections" DROP CONSTRAINT "urgent_rejections_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_rejections" DROP CONSTRAINT "urgent_rejections_urgent_request_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_request_candidates" DROP CONSTRAINT "urgent_request_candidates_professional_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_request_candidates" DROP CONSTRAINT "urgent_request_candidates_urgent_request_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_requests" DROP CONSTRAINT "urgent_requests_client_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_requests" DROP CONSTRAINT "urgent_requests_service_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."urgent_tracking" DROP CONSTRAINT "urgent_tracking_urgent_request_id_fkey";

-- DropIndex
DROP INDEX "public"."cotizacion_respuestas_cotizacion_id_idx";

-- DropIndex
DROP INDEX "public"."cotizacion_respuestas_estado_idx";

-- DropIndex
DROP INDEX "public"."cotizacion_respuestas_profesional_id_idx";

-- DropIndex
DROP INDEX "public"."cotizaciones_cliente_id_idx";

-- DropIndex
DROP INDEX "public"."cotizaciones_creado_en_idx";

-- DropIndex
DROP INDEX "public"."disponibilidad_esta_disponible_fecha_idx";

-- DropIndex
DROP INDEX "public"."disponibilidad_reservado_por_idx";

-- DropIndex
DROP INDEX "public"."disponibilidad_servicio_id_idx";

-- DropIndex
DROP INDEX "public"."favoritos_cliente_id_idx";

-- DropIndex
DROP INDEX "public"."favoritos_profesional_id_idx";

-- DropIndex
DROP INDEX "public"."mensajes_conversation_id_idx";

-- DropIndex
DROP INDEX "public"."mensajes_created_at_idx";

-- DropIndex
DROP INDEX "public"."mensajes_recipient_id_created_at_idx";

-- DropIndex
DROP INDEX "public"."mensajes_sender_id_created_at_idx";

-- DropIndex
DROP INDEX "public"."mensajes_sender_id_recipient_id_created_at_idx";

-- DropIndex
DROP INDEX "public"."mensajes_status_idx";

-- DropIndex
DROP INDEX "public"."pagos_cliente_id_estado_creado_en_idx";

-- DropIndex
DROP INDEX "public"."pagos_creado_en_idx";

-- DropIndex
DROP INDEX "public"."pagos_estado_fecha_liberacion_programada_idx";

-- DropIndex
DROP INDEX "public"."pagos_estado_idx";

-- DropIndex
DROP INDEX "public"."pagos_fecha_liberacion_programada_idx";

-- DropIndex
DROP INDEX "public"."pagos_fecha_pago_idx";

-- DropIndex
DROP INDEX "public"."pagos_mercado_pago_id_idx";

-- DropIndex
DROP INDEX "public"."pagos_mercado_pago_preference_id_idx";

-- DropIndex
DROP INDEX "public"."pagos_mercado_pago_preference_id_key";

-- DropIndex
DROP INDEX "public"."pagos_profesional_id_estado_fecha_pago_idx";

-- DropIndex
DROP INDEX "public"."pagos_referencia_externa_idx";

-- DropIndex
DROP INDEX "public"."pagos_webhook_procesado_idx";

-- DropIndex
DROP INDEX "public"."idx_professionals_completion_score";

-- DropIndex
DROP INDEX "public"."idx_professionals_last_update";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_especialidad_estado_verificacion_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_especialidad_zona_cobertura_califica_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_esta_disponible_calificacion_promedi_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_esta_disponible_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_estado_verificacion_calificacion_pro_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_matricula_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_matricula_key";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_matricula_zona_cobertura_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_tipo_tarifa_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_zona_cobertura_especialidad_idx";

-- DropIndex
DROP INDEX "public"."perfiles_profesionales_zona_cobertura_idx";

-- DropIndex
DROP INDEX "public"."servicios_cliente_id_estado_idx";

-- DropIndex
DROP INDEX "public"."servicios_cliente_id_fecha_agendada_idx";

-- DropIndex
DROP INDEX "public"."servicios_creado_en_idx";

-- DropIndex
DROP INDEX "public"."servicios_es_urgente_estado_idx";

-- DropIndex
DROP INDEX "public"."servicios_es_urgente_idx";

-- DropIndex
DROP INDEX "public"."servicios_estado_creado_en_idx";

-- DropIndex
DROP INDEX "public"."servicios_fecha_agendada_idx";

-- DropIndex
DROP INDEX "public"."servicios_profesional_id_estado_idx";

-- DropIndex
DROP INDEX "public"."servicios_profesional_id_fecha_agendada_idx";

-- DropIndex
DROP INDEX "public"."servicios_recurrrentes_activo_idx";

-- DropIndex
DROP INDEX "public"."servicios_recurrrentes_cliente_id_idx";

-- DropIndex
DROP INDEX "public"."servicios_recurrrentes_fecha_inicio_idx";

-- DropIndex
DROP INDEX "public"."servicios_recurrrentes_frecuencia_idx";

-- DropIndex
DROP INDEX "public"."servicios_recurrrentes_profesional_id_idx";

-- DropIndex
DROP INDEX "public"."usuarios_dni_esta_verificado_idx";

-- DropIndex
DROP INDEX "public"."usuarios_dni_idx";

-- DropIndex
DROP INDEX "public"."usuarios_dni_key";

-- DropIndex
DROP INDEX "public"."usuarios_dni_rol_idx";

-- DropIndex
DROP INDEX "public"."usuarios_facebook_id_key";

-- DropIndex
DROP INDEX "public"."usuarios_sms_enabled_idx";

-- DropIndex
DROP INDEX "public"."usuarios_telefono_idx";

-- AlterTable
ALTER TABLE "cotizacion_respuestas" DROP COLUMN "respondido_en",
DROP COLUMN "estado",
ADD COLUMN     "estado" "EstadoCotizacion" NOT NULL DEFAULT 'PENDIENTE';

-- AlterTable
ALTER TABLE "cotizaciones" DROP COLUMN "fotos_urls",
DROP COLUMN "profesionales_solicitados",
ADD COLUMN     "comentario_admin" TEXT,
ADD COLUMN     "documento_url" TEXT,
ADD COLUMN     "estado" TEXT NOT NULL DEFAULT 'pendiente';

-- AlterTable
ALTER TABLE "logros" DROP COLUMN "created_at",
DROP COLUMN "updated_at",
ADD COLUMN     "icono" TEXT NOT NULL,
ALTER COLUMN "puntos" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "logros_usuario" DROP COLUMN "created_at",
DROP COLUMN "user_id",
ADD COLUMN     "obtenido_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "usuario_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "mensajes" DROP COLUMN "conversation_id",
DROP COLUMN "created_at",
DROP COLUMN "image_url",
DROP COLUMN "message",
DROP COLUMN "read_at",
DROP COLUMN "recipient_id",
DROP COLUMN "sender_id",
DROP COLUMN "status",
ADD COLUMN     "contenido" TEXT NOT NULL,
ADD COLUMN     "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "destinatario_id" TEXT NOT NULL,
ADD COLUMN     "esta_leido" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "remitente_id" TEXT NOT NULL,
ADD COLUMN     "servicio_id" TEXT,
ADD COLUMN     "url_imagen" TEXT;

-- AlterTable
ALTER TABLE "pagos" DROP COLUMN "actualizado_en",
DROP COLUMN "actualizado_por",
DROP COLUMN "creado_por",
DROP COLUMN "datos_adicionales",
DROP COLUMN "fecha_expiracion_preference",
DROP COLUMN "fecha_liberacion_programada",
DROP COLUMN "intentos_webhook",
DROP COLUMN "max_intentos_webhook",
DROP COLUMN "metadata",
DROP COLUMN "monto_procesamiento",
DROP COLUMN "notas_admin",
DROP COLUMN "referencia_externa",
DROP COLUMN "ultimo_webhook_procesado_en",
DROP COLUMN "version",
DROP COLUMN "webhook_procesado",
ALTER COLUMN "comision_plataforma" DROP DEFAULT,
DROP COLUMN "estado",
ADD COLUMN     "estado" TEXT NOT NULL DEFAULT 'pendiente';

-- AlterTable
ALTER TABLE "perfiles_profesionales" DROP COLUMN "coverage_zone_id",
DROP COLUMN "last_profile_update",
DROP COLUMN "matricula",
DROP COLUMN "profile_completion_score",
DROP COLUMN "profile_views_count";

-- AlterTable
ALTER TABLE "servicios" DROP COLUMN "estado",
ADD COLUMN     "estado" "EstadoServicio" NOT NULL DEFAULT 'PENDIENTE';

-- AlterTable
ALTER TABLE "servicios_recurrrentes" DROP COLUMN "activo",
DROP COLUMN "actualizado_en",
DROP COLUMN "creado_en",
DROP COLUMN "descuento_recurrencia",
DROP COLUMN "dia_mes",
DROP COLUMN "dia_semana",
DROP COLUMN "duracion_horas",
DROP COLUMN "fecha_fin",
DROP COLUMN "hora_inicio",
DROP COLUMN "tarifa_base";

-- AlterTable
ALTER TABLE "usuarios" DROP COLUMN "bloqueado_hasta",
DROP COLUMN "dni",
DROP COLUMN "facebook_id",
DROP COLUMN "failed_login_attempts";

-- AlterTable
ALTER TABLE "verification_requests" DROP COLUMN "revisado_en",
DROP COLUMN "revisado_por";

-- DropTable
DROP TABLE "public"."BudgetOffer";

-- DropTable
DROP TABLE "public"."BudgetRequest";

-- DropTable
DROP TABLE "public"."BudgetRequestProfessional";

-- DropTable
DROP TABLE "public"."admin_audit_log";

-- DropTable
DROP TABLE "public"."admin_profile";

-- DropTable
DROP TABLE "public"."admin_users";

-- DropTable
DROP TABLE "public"."appointments";

-- DropTable
DROP TABLE "public"."audit_log";

-- DropTable
DROP TABLE "public"."blocked_slots";

-- DropTable
DROP TABLE "public"."calendar_sync";

-- DropTable
DROP TABLE "public"."certifications";

-- DropTable
DROP TABLE "public"."comisiones_historial";

-- DropTable
DROP TABLE "public"."commission_settings";

-- DropTable
DROP TABLE "public"."conversations";

-- DropTable
DROP TABLE "public"."coverage_zones";

-- DropTable
DROP TABLE "public"."csrf_tokens";

-- DropTable
DROP TABLE "public"."cuentas_bancarias";

-- DropTable
DROP TABLE "public"."disputas_pagos";

-- DropTable
DROP TABLE "public"."eventos_pagos";

-- DropTable
DROP TABLE "public"."experiences";

-- DropTable
DROP TABLE "public"."identity_verification";

-- DropTable
DROP TABLE "public"."moderation_reports";

-- DropTable
DROP TABLE "public"."notification_analytics";

-- DropTable
DROP TABLE "public"."notification_groups";

-- DropTable
DROP TABLE "public"."notification_preferences";

-- DropTable
DROP TABLE "public"."notification_queue";

-- DropTable
DROP TABLE "public"."notifications";

-- DropTable
DROP TABLE "public"."portfolio_photos";

-- DropTable
DROP TABLE "public"."professional_reputation";

-- DropTable
DROP TABLE "public"."professional_specialties";

-- DropTable
DROP TABLE "public"."professionals_availability";

-- DropTable
DROP TABLE "public"."refresh_tokens";

-- DropTable
DROP TABLE "public"."reputation_history";

-- DropTable
DROP TABLE "public"."retiros";

-- DropTable
DROP TABLE "public"."settings";

-- DropTable
DROP TABLE "public"."specialties";

-- DropTable
DROP TABLE "public"."typing_indicators";

-- DropTable
DROP TABLE "public"."urgent_assignments";

-- DropTable
DROP TABLE "public"."urgent_pricing_rules";

-- DropTable
DROP TABLE "public"."urgent_rejections";

-- DropTable
DROP TABLE "public"."urgent_request_candidates";

-- DropTable
DROP TABLE "public"."urgent_requests";

-- DropTable
DROP TABLE "public"."urgent_tracking";

-- DropEnum
DROP TYPE "public"."CommissionEventType";

-- DropEnum
DROP TYPE "public"."CommissionType";

-- DropEnum
DROP TYPE "public"."NotificationPriority";

-- DropEnum
DROP TYPE "public"."PaymentStatus";

-- DropEnum
DROP TYPE "public"."WithdrawalStatus";

-- CreateTable
CREATE TABLE "notificaciones" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "metadata" TEXT,
    "esta_leido" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "logros_usuario_usuario_id_logro_id_key" ON "logros_usuario"("usuario_id", "logro_id");

-- CreateIndex
CREATE INDEX "mensajes_remitente_id_destinatario_id_idx" ON "mensajes"("remitente_id", "destinatario_id");

-- CreateIndex
CREATE INDEX "mensajes_creado_en_idx" ON "mensajes"("creado_en");

-- CreateIndex
CREATE INDEX "servicios_estado_idx" ON "servicios"("estado");

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_remitente_id_fkey" FOREIGN KEY ("remitente_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_destinatario_id_fkey" FOREIGN KEY ("destinatario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificaciones" ADD CONSTRAINT "notificaciones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logros_usuario" ADD CONSTRAINT "logros_usuario_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
