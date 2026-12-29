import { Catalog } from '../src/catalog.ts';
import { formats } from '../src/formats.ts';

import { describe, expect, test } from 'vite-plus/test';

describe('formats', () => {
    test('rejects a FormatJS message without a string defaultMessage and takes the fields FormatJS adds', () => {
        // Given
        const catalog = new Catalog(`{
    "a.saveButton": "Save",
    "b.saveButton": { "defaultMessage": "Save", "start": 10, "description": { "context": "toolbar" } },
    "c.saveButton": { "description": "x" },
    "d.saveButton": { "defaultMessage": 5 },
    "e.saveButton": { "defaultMessage": "Save", "description": 5 }
}`);

        // When / Then
        expect(formats.formatjs.read(catalog).errors).toEqual([
            {
                message: 'A FormatJS catalog holds a message object, with a defaultMessage, under each ID.',
                line: 2,
                column: 5,
            },
            { message: 'This message has no defaultMessage.', line: 4, column: 5 },
            { message: "A message's defaultMessage is a string.", line: 5, column: 23 },
            { message: "A message's description is a string or an object.", line: 6, column: 49 },
        ]);
    });
});
