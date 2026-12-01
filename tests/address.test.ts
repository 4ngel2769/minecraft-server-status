import { describe, expect, it } from 'vitest';
import { addressToSlug, defaultPort, displayAddress, parseAddress, slugToAddress } from '../src/lib/address';

describe('address parsing', () => {
  it('applies edition default ports', () => {
    expect(parseAddress('mc.example.net')).toEqual({ host: 'mc.example.net', port: 25565, edition: 'java' });
    expect(parseAddress('mc.example.net', 'bedrock')).toEqual({ host: 'mc.example.net', port: 19132, edition: 'bedrock' });
    expect(defaultPort('bedrock')).toBe(19132);
  });

  it('parses host:port, IPv4 and bracketed IPv6', () => {
    expect(parseAddress('10.0.0.5:25570')).toEqual({ host: '10.0.0.5', port: 25570, edition: 'java' });
    expect(parseAddress('[::1]:19132', 'bedrock')).toEqual({ host: '::1', port: 19132, edition: 'bedrock' });
    expect(parseAddress('  play.example.net/  ').host).toBe('play.example.net');
  });

  it('round-trips through slugs and hides default ports when displaying', () => {
    const address = parseAddress('PLAY.example.net:25566');
    expect(addressToSlug(address)).toBe('PLAY.example.net:25566');
    expect(slugToAddress(addressToSlug(address))).toEqual(address);
    expect(displayAddress(parseAddress('mc.example.net'))).toBe('mc.example.net');
    expect(displayAddress(parseAddress('mc.example.net:25566'))).toBe('mc.example.net:25566');
  });
});
