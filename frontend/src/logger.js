const log = (level) => (message, data = {}) =>
  console[level](JSON.stringify({ time: new Date().toISOString(), level, message, ...data }));

export const logger = { info: log('info'), error: log('error') };