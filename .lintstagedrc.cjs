module.exports = {
  '*.{ts,tsx,js,jsx,mjs,cjs}': (filenames) => {
    const filtered = filenames.filter(
      (f) =>
        !f.replace(/\\/g, '/').includes('/.next/') &&
        !f.endsWith('next-env.d.ts') &&
        !f.replace(/\\/g, '/').includes('/tests/perf/'),
    );
    if (filtered.length === 0) return [];
    return [`eslint --max-warnings=0 --no-warn-ignored --fix ${filtered.join(' ')}`];
  },
  '*.{json,md,yml,yaml}': ['prettier --write'],
};
