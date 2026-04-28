import { AsyncLocalStorage } from 'async_hooks';
import pino from 'pino';

export const baseLogger = pino();
export const storage = new AsyncLocalStorage();

export function getLogger() {
  return storage.getStore() || baseLogger;
}
