import { describe, expect, it } from 'vitest'
import { answerUrl, assistantFor, isMetadataClientId, redirectMatches, redirectsOfClientId, registeredClientId, resourceMatches, safeReturnPath, validRedirects } from './oauth'

const CLAUDE = 'https://claude.ai/api/mcp/auth_callback'

describe('where a code can be sent', () => {
  it('accepts the known assistants and local apps', () => {
    expect(assistantFor(CLAUDE)).toBe('Claude')
    expect(assistantFor('https://chatgpt.com/connector_platform_oauth_redirect')).toBe('ChatGPT')
    expect(assistantFor('https://chatgpt.com/connector/oauth/abc-123_X')).toBe('ChatGPT')
    expect(assistantFor('http://localhost:3118/callback')).toBeTruthy()
  })

  it('rejects lookalikes and tricks', () => {
    for (const u of ['https://evil.com/api/mcp/auth_callback', 'https://claude.ai.evil.com/api/mcp/auth_callback', 'https://claude.ai@evil.com/api/mcp/auth_callback', 'http://claude.ai/api/mcp/auth_callback', 'https://claude.ai:8443/api/mcp/auth_callback', 'https://claude.ai/other', 'https://claude.ai/api/mcp/auth_callback/../../../x', 'http://localhost.evil.com/callback', 'javascript:alert(1)', `${CLAUDE}#x`, '', 'constructor']) {
      expect(assistantFor(u), u).toBeNull()
    }
  })

  it('needs an exact match, except the port of a local app', () => {
    expect(redirectMatches([CLAUDE], CLAUDE)).toBe(true)
    expect(redirectMatches([CLAUDE], `${CLAUDE}?x=1`)).toBe(false)
    expect(redirectMatches(['http://localhost/callback'], 'http://localhost:4000/callback')).toBe(true)
    expect(redirectMatches(['http://localhost/callback'], 'http://localhost:4000/other')).toBe(false)
  })

  it('only fetches client metadata from the assistants, never from an address someone sends', () => {
    expect(isMetadataClientId('https://chatgpt.com/oauth/client.json')).toBe(true)
    for (const u of ['https://169.254.169.254/latest', 'http://claude.ai/x', 'https://claude.ai/', 'https://evil.com/client.json']) expect(isMetadataClientId(u), u).toBe(false)
  })
})

describe('client id', () => {
  it('carries its registration signed', () => {
    const id = registeredClientId([CLAUDE], 's1')
    expect(redirectsOfClientId(id, 's1')).toEqual([CLAUDE])
    expect(redirectsOfClientId(id, 's2')).toBeNull()
    expect(redirectsOfClientId(`${Buffer.from('["http://localhost/x"]').toString('base64url')}.${id.split('.')[1]}`, 's1')).toBeNull()
    expect(redirectsOfClientId('nothing', 's1')).toBeNull()
  })

  it('rejects the whole registration when one address is not allowed', () => {
    expect(validRedirects([CLAUDE, 'https://evil.com/cb'])).toBeNull()
    expect(validRedirects([])).toBeNull()
  })
})

it('returns only to the consent page after signing in', () => {
  expect(safeReturnPath('/es/connect-ai?client_id=a&state=b')).toBeTruthy()
  for (const p of ['https://evil.com', '//evil.com/es/connect-ai?x', '/es/dashboard/admin', '/es/connect-ai/../x?y', '/es/connect-ai?a\\b', undefined, ['a']]) expect(safeReturnPath(p)).toBeNull()
})

it('answers with who is answering, keeping what the address already had', () => {
  const u = new URL(answerUrl('http://localhost:1/cb?k=v', 'https://www.imsoft.io', { code: 'c', state: null }))
  expect(Object.fromEntries(u.searchParams)).toEqual({ k: 'v', code: 'c', iss: 'https://www.imsoft.io' })
})

it('rejects a token request for another resource', () => {
  expect(resourceMatches('https://www.imsoft.io/api/mcp/', 'https://www.imsoft.io/api/mcp')).toBe(true)
  expect(resourceMatches(null, 'https://www.imsoft.io/api/mcp')).toBe(true)
  expect(resourceMatches('https://other.com/mcp', 'https://www.imsoft.io/api/mcp')).toBe(false)
})
