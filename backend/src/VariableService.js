/**
 * Dynamic dropdown & system variable service backed by VARIABLES sheet + CacheService.
 */
const VariableService = {
  getVariables(category) {
    const cache = CacheService.getScriptCache();
    const cacheKey = 'VARIABLES_ALL_V1';
    let rows = null;

    const cached = cache.get(cacheKey);
    if (cached) {
      rows = JSON.parse(cached);
    } else {
      const table = SheetRepo.readTable(CONFIG.SHEETS.VARIABLES);
      rows = table.rows;
      cache.put(cacheKey, JSON.stringify(rows), CONFIG.CACHE_TTL_SECONDS);
    }

    return rows
      .filter((r) => !category || String(r.CATEGORY) === String(category))
      .sort((a, b) => Number(a.SORT_ORDER || 0) - Number(b.SORT_ORDER || 0));
  },
};
