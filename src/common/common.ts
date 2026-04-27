export const removeUndefined = <T extends Record<string, unknown>>(obj: T) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value != undefined)
  );
};

export const removeDeepKeys = <T>(value: T, keysToRemove: string[]): T => {
  if (Array.isArray(value)) {
    return value.map((v) => removeDeepKeys(v, keysToRemove)) as T;
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).reduce(
      (acc, [key, val]) => {
        if (keysToRemove.includes(key)) return acc;

        acc[key] = removeDeepKeys(val, keysToRemove);

        return acc;
      },

      {} as Record<string, unknown>
    ) as T;
  }
  return value;
};
