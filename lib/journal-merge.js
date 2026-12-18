function itemKey(item) {
  if (typeof item === "string") return item;
  if (!item || typeof item !== "object") return JSON.stringify(item);
  if (item.occurrence !== undefined) return `${item.id}/${item.occurrence}`;
  if (item.date !== undefined && item.id !== undefined)
    return `${item.id}/${item.date}`;
  return item.id !== undefined ? item.id : JSON.stringify(item);
}

function mergeValue(base, latest, next) {
  if (Array.isArray(base) && Array.isArray(latest) && Array.isArray(next)) {
    if (
      base.every(
        (item) => item && typeof item === "object" && item.id !== undefined,
      ) &&
      next.every(
        (item) => item && typeof item === "object" && item.id !== undefined,
      )
    ) {
      const result = latest.map((item) => ({ ...item }));
      const baseByKey = new Map(base.map((item) => [itemKey(item), item]));
      const nextByKey = new Map(next.map((item) => [itemKey(item), item]));
      for (const key of baseByKey.keys()) {
        if (!nextByKey.has(key)) {
          const index = result.findIndex((item) => itemKey(item) === key);
          if (index >= 0) result.splice(index, 1);
        }
      }
      for (const [key, nextItem] of nextByKey) {
        const latestIndex = result.findIndex((item) => itemKey(item) === key);
        const baseItem = baseByKey.get(key);
        if (baseItem) {
          const mergedItem = mergeValue(
            baseItem,
            latestIndex >= 0 ? result[latestIndex] : baseItem,
            nextItem,
          );
          if (latestIndex >= 0) result[latestIndex] = mergedItem;
          else result.push(mergedItem);
        } else if (latestIndex < 0) {
          result.push(nextItem);
        }
      }
      return result;
    }
    if (JSON.stringify(base) === JSON.stringify(next)) return latest;
    const length = Math.max(base.length, latest.length, next.length);
    const result = [];
    for (let index = 0; index < length; index += 1) {
      if (JSON.stringify(next[index]) !== JSON.stringify(base[index])) {
        result.push(next[index]);
      } else if (index < latest.length) {
        result.push(latest[index]);
      } else if (index < next.length) {
        result.push(next[index]);
      }
    }
    return result.filter((item) => item !== undefined);
  }
  if (
    base &&
    typeof base === "object" &&
    latest &&
    typeof latest === "object" &&
    next &&
    typeof next === "object" &&
    !Array.isArray(base)
  ) {
    const result = { ...latest };
    for (const key of new Set([...Object.keys(base), ...Object.keys(next)])) {
      if (JSON.stringify(base[key]) !== JSON.stringify(next[key])) {
        result[key] = mergeValue(base[key], latest[key], next[key]);
      }
    }
    return result;
  }
  return JSON.stringify(base) !== JSON.stringify(next) ? next : latest;
}

export function mergeJournal(base, latest, next) {
  const merged = { ...latest };
  for (const key of new Set([...Object.keys(base), ...Object.keys(next)])) {
    const oldValue = base[key];
    const latestValue = latest[key];
    const nextValue = next[key];
    if (Array.isArray(oldValue) && Array.isArray(nextValue)) {
      let values = Array.isArray(latestValue) ? [...latestValue] : [];
      const oldByKey = new Map(
        oldValue.map((item) => [itemKey(item), JSON.stringify(item)]),
      );
      const nextByKey = new Map(
        nextValue.map((item) => [itemKey(item), JSON.stringify(item)]),
      );
      for (const keyValue of oldByKey.keys()) {
        if (!nextByKey.has(keyValue)) {
          values = values.filter((item) => itemKey(item) !== keyValue);
        }
      }
      for (const [keyValue, nextJson] of nextByKey) {
        const nextItem = nextValue.find((item) => itemKey(item) === keyValue);
        if (oldByKey.get(keyValue) !== nextJson) {
          const index = values.findIndex((item) => itemKey(item) === keyValue);
          const baseItem = oldValue.find((item) => itemKey(item) === keyValue);
          if (index >= 0) {
            values[index] = mergeValue(baseItem, values[index], nextItem);
          } else {
            values.push(nextItem);
          }
        }
      }
      merged[key] = values;
    } else if (
      oldValue &&
      typeof oldValue === "object" &&
      !Array.isArray(oldValue) &&
      nextValue &&
      typeof nextValue === "object" &&
      !Array.isArray(nextValue)
    ) {
      merged[key] = mergeValue(oldValue, latestValue, nextValue);
    } else if (JSON.stringify(oldValue) !== JSON.stringify(nextValue)) {
      merged[key] = nextValue;
    }
  }
  return merged;
}
