import { requireOptionalNativeModule } from 'expo-modules-core';

import { disableVisits, visitsEnabled, VISITS_TASK } from './visits';

// «Tus visitas» se quitó (Parco, 1 dic 2026). Quien la tenía activa en una
// versión anterior todavía puede tener geocercas: la tarea sigue definida
// para que el sistema no despierte una tarea que no existe, y al primer aviso
// (o al abrir la app) se apagan. Nada se manda al servidor.
if (requireOptionalNativeModule('ExpoTaskManager')) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const TaskManager = require('expo-task-manager') as typeof import('expo-task-manager');
  TaskManager.defineTask(VISITS_TASK, async () => {
    await disableVisits().catch(() => {});
  });
  visitsEnabled().then((on) => (on ? disableVisits() : undefined)).catch(() => {});
}
