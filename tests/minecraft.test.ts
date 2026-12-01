import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/lib/address';
import { normalizeStatus } from '../src/lib/server/minecraft';

describe('status normalization', () => {
  const address = parseAddress('mc.example.net:25566');

  it('maps a Java provider payload and drops unsafe values', () => {
    const status = normalizeStatus(
      {
        online: true,
        ip_address: '203.0.113.5',
        port: 25566,
        version: { name_clean: '1.21.4', protocol: 769 },
        players: { online: 3, max: 20, list: ['Alex', { name: 'Steve' }] },
        motd: { raw: ['§aWelcome'] },
        icon: 'javascript:alert(1)',
        eula_blocked: true,
        srv_record: { host: 'mc.example.net', port: 25566 }
      },
      address,
      'mcstatus.io',
      '2026-12-01T00:00:00.000Z'
    );

    expect(status.online).toBe(true);
    expect(status.version).toBe('1.21.4');
    expect(status.protocol).toBe(769);
    expect(status.players.list).toEqual(['Alex', 'Steve']);
    expect(status.motd?.clean).toEqual(['Welcome']);
    expect(status.icon).toBeUndefined();
    expect(status.dns.srv).toEqual({ host: 'mc.example.net', port: 25566 });
    expect(status.diagnostics.eulaBlocked).toBe(true);
    expect(status.diagnostics.mojangBlocked).toBe(false);
  });

  it('turns an offline response into a status without throwing', () => {
    const status = normalizeStatus({ online: false }, address, 'mcsrvstat.us', '2026-12-01T00:00:00.000Z');
    expect(status.online).toBe(false);
    expect(status.players).toEqual({ online: 0, max: 0 });
    expect(status.motd).toBeUndefined();
  });
});
