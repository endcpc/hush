import { describe, expect, it } from 'vitest';
import { checkForUpdate, isOutdated } from '../web/lib/version';

describe('前端版本檢查', () => {
  it('伺服器版本號不同才算有新版本', () => {
    expect(isOutdated('abc-1', { build: 'abc-2' })).toBe(true);
    expect(isOutdated('abc-1', { build: 'abc-1' })).toBe(false);
    expect(isOutdated('abc-1', null)).toBe(false);
    expect(isOutdated('abc-1', { build: '' })).toBe(false);
    expect(isOutdated('abc-1', { build: 42 })).toBe(false);
    // 開發模式沒有版本號，不提示。
    expect(isOutdated('dev', { build: 'abc-2' })).toBe(false);
  });

  it('沒有 version.json 或網路錯誤時不提示', async () => {
    const notFound = (async () => new Response('nope', { status: 404 })) as typeof fetch;
    const broken = (async () => {
      throw new TypeError('network error');
    }) as typeof fetch;
    expect(await checkForUpdate(notFound)).toBe(false);
    expect(await checkForUpdate(broken)).toBe(false);
  });

  it('建置時會帶入版本號，伺服器版本不同就提示', async () => {
    const newer = (async () => Response.json({ build: 'someone-else' })) as typeof fetch;
    expect(await checkForUpdate(newer)).toBe(true);
  });
});
