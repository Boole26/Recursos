// /api/health y /api/config. Módulo mínimo: no tiene reglas ni tablas propias,
// por eso solo trae routes y controller.
import { Hono } from 'hono';
import type { AppEnv } from '../../config/bindings';
import * as controller from './system.controller';

export const systemRoutes = new Hono<AppEnv>()
  .get('/health', (c) => controller.health(c))
  .get('/config', (c) => controller.config(c));
