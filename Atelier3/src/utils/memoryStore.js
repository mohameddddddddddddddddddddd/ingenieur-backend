export function createMemoryStore(seed = []) {
  const items = seed.map((item) => ({ ...item }));
  let nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  return {
    all: () => items,
    find: (id) => items.find((item) => item.id === id) ?? null,
    filter: (predicate) => items.filter(predicate),
    insert(data) {
      const item = { id: nextId++, ...data };
      items.push(item);
      return item;
    },
    replace(id, data) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      items[index] = { id, ...data };
      return items[index];
    },
    merge(id, data) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      items[index] = { ...items[index], ...data, id };
      return items[index];
    },
    delete(id) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      return items.splice(index, 1)[0];
    },
  };
}
