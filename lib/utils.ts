export const generateId = (): string => {
  // Safe UUID generation that works in non-secure contexts
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try {
      return crypto.randomUUID();
    } catch (e) {
      console.warn('crypto.randomUUID failed, falling back', e);
    }
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const getEnv = (key: string): string | undefined => {
  try {
    // @ts-ignore
    return process.env[key];
  } catch (e) {
    return undefined;
  }
};
