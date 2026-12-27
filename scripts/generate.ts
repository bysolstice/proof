import { catalogSchema } from '../src/schema.ts';

import { renderView } from './view.ts';

import { writeFile } from 'node:fs/promises';

export const generated = {
    'catalog.schema.json': `${JSON.stringify(catalogSchema, null, 4)}\n`,
    'vale/styles/config/views/Solstice.yml': renderView(),
} as const;

if (import.meta.main) {
    const root = new URL('../', import.meta.url);

    await Promise.all(Object.entries(generated).map(([path, content]) => writeFile(new URL(path, root), content)));
}
