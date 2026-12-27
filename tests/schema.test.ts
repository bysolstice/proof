import { untypedKeys } from '../src/schema.ts';

import { expect, test } from 'vite-plus/test';

test('takes a catalog of typed keys in nested groups', () => {
    // Given
    const catalog = {
        revokeKey: {
            dialogTitle: 'Revoke {name}?',
            confirmButton: 'Revoke Key',
            dialogBody: 'Scripts using this key stop working at once.',
            details: { rememberDeviceCheckboxLabel: 'Remember this device' },
        },
    };

    // When / Then
    expect(untypedKeys(catalog)).toEqual([]);
});

test('rejects a string under a key without a suffix', () => {
    // Given
    const catalog = { invitation: { accept: 'Accept Invitation', acceptButton: 'Accept' } };

    // When / Then
    expect(untypedKeys(catalog)).toEqual([
        {
            pointer: '/invitation/accept',
            message: 'This key has no element-type suffix. End it in the type of the string it holds.',
        },
    ]);
});

test('rejects a group or a number under a typed key', () => {
    // Given
    const catalog = { saveButton: { label: 'Save' }, countLabel: 2 };

    // When / Then
    expect(untypedKeys(catalog)).toEqual([
        { pointer: '/saveButton', message: 'A key with an element-type suffix holds a string.' },
        { pointer: '/countLabel', message: 'A key with an element-type suffix holds a string.' },
    ]);
});
