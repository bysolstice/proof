import { elementTypes, keyPattern, longerTypes } from '../src/element-types.ts';
import type { ElementType } from '../src/element-types.ts';

import { Document } from 'yaml';

const keyIs = (types: ElementType[]): string => `(toString($key) =~ r/${keyPattern(types)}/)`;

const expression = (type: ElementType): string => {
    const longer = longerTypes(type);
    const tests = ['(typeOf($this) == "string")', keyIs([type]), ...(longer.length > 0 ? [`!${keyIs(longer)}`] : [])];

    return `search(${tests.join(' && ')})`;
};

export const renderView = (): string => {
    const view = new Document({
        engine: 'dasel',
        scopes: elementTypes.map((type) => ({ name: type.scope, expr: expression(type), type: 'md' })),
    });

    view.commentBefore = ' Generated from src/element-types.ts by `pnpm run generate`.';

    return view.toString({ lineWidth: 0 });
};
