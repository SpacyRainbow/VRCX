import { describe, expect, it } from 'vitest';

import { VIP_MARKER } from '../../constants/feedFilters';
import {
    getNotificationMessage,
    toNotificationText
} from '../notificationMessage';

describe('getNotificationMessage VIP marker', () => {
    const joined = (extra) => ({
        type: 'OnPlayerJoined',
        displayName: 'Someone',
        ...extra
    });

    it('marks a favorited user', () => {
        const result = getNotificationMessage(joined({ isFavorite: true }), '');
        expect(result.title).toBe(`${VIP_MARKER} Someone`);
        expect(result.body).toBe('has joined');
    });

    it('leaves a non-favorited friend untouched', () => {
        const result = getNotificationMessage(
            joined({ isFriend: true, isFavorite: false }),
            ''
        );
        expect(result.title).toBe('Someone');
    });

    it('leaves a noty with no favorite flag untouched', () => {
        expect(getNotificationMessage(joined(), '').title).toBe('Someone');
    });

    it('speaks a word instead of the glyph for TTS', () => {
        const result = getNotificationMessage(
            joined({ isFavorite: true }),
            '',
            undefined,
            { vipMarker: 'speech' }
        );
        expect(result.title).not.toContain(VIP_MARKER);
        expect(
            toNotificationText(result.title, result.body, joined().type)
        ).toBe('Favorites, Someone has joined');
    });

    it('honours a display name override alongside the marker', () => {
        const result = getNotificationMessage(
            joined({ isFavorite: true }),
            '',
            'Nickname'
        );
        expect(result.title).toBe(`${VIP_MARKER} Nickname`);
    });

    it('can be suppressed', () => {
        const result = getNotificationMessage(
            joined({ isFavorite: true }),
            '',
            undefined,
            { vipMarker: 'none' }
        );
        expect(result.title).toBe('Someone');
    });

    it('marks other user-centric types', () => {
        for (const type of ['OnPlayerLeft', 'OnPlayerJoining', 'Offline']) {
            const result = getNotificationMessage(
                { type, displayName: 'Someone', isFavorite: true },
                ''
            );
            expect(result.title).toBe(`${VIP_MARKER} Someone`);
        }
    });

    it('returns null for unknown types without throwing', () => {
        expect(
            getNotificationMessage(
                { type: 'NopeNotAType', isFavorite: true },
                ''
            )
        ).toBeNull();
    });
});
