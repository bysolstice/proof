import { untypedKeys } from '../src/schema.ts';

import { describe, expect, test } from 'vite-plus/test';

describe('element-type suffixes', () => {
    test.for(['createButton', 'description'])('types %s', (key) => {
        // When / Then
        expect(untypedKeys({ [key]: 'x' })).toEqual([]);
    });

    test.for(['rebutton', 'invite'])('leaves %s untyped', (key) => {
        // When / Then
        expect(untypedKeys({ [key]: 'x' }).map((untyped) => untyped.pointer)).toEqual([`/${key}`]);
    });
});
