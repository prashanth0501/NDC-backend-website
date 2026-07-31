/**
 * Checks if a data object contains real content rather than just empty scaffolding.
 * Recursively inspects strings, arrays, and objects.
 */
export function hasRealData(data: any): boolean {
  if (data === null || data === undefined) {
    return false;
  }

  if (typeof data === "string") {
    return data.trim().length > 0;
  }

  if (typeof data === "number" || typeof data === "boolean") {
    // We treat 0 and false as "empty" for the purpose of scaffolding, 
    // unless you want to consider them real data. Usually text/arrays are what matters.
    if (typeof data === "number" && data === 0) return false;
    if (typeof data === "boolean" && data === false) return false;
    return true;
  }

  if (Array.isArray(data)) {
    // If the array has any item that contains real data, return true
    for (const item of data) {
      if (hasRealData(item)) return true;
    }
    return false;
  }

  if (typeof data === "object") {
    // For objects, check if any key has real data
    for (const key of Object.keys(data)) {
      if (hasRealData(data[key])) return true;
    }
    return false;
  }

  return false;
}
