import { useMemo, useState } from 'react';

/* Sortable-table helper: returns rows sorted by `key`/`dir` and a header
   toggle. Pure presentation logic; data layer untouched. */
export function useSort(rows, initialKey, initialDir = 1) {
  const [key, setKey] = useState(initialKey);
  const [dir, setDir] = useState(initialDir);
  const sorted = useMemo(() => {
    const copy = [...(rows || [])];
    copy.sort((a, b) => {
      const x = a[key];
      const y = b[key];
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
    });
    return copy;
  }, [rows, key, dir]);
  function toggle(nextKey) {
    if (nextKey === key) setDir((d) => -d);
    else {
      setKey(nextKey);
      setDir(1);
    }
  }
  return { sorted, key, dir, toggle };
}
