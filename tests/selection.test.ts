import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('自己訊息泡泡的選取顏色', () => {
  it('bubble-own 有自己的選取色，且不是全域的紫色', () => {
    const css = read('web/styles.css');
    const rule = css.match(/\.bubble-own::selection,\s*\.bubble-own \*::selection\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    const body = rule![1];
    expect(body).toMatch(/background:\s*rgba\(255,\s*255,\s*255/);
    expect(body).toMatch(/color:\s*#[0-9a-f]{6}/i);
    expect(body).not.toContain('124, 108, 255');
  });

  it('所有紫色底的自己訊息泡泡都套用 bubble-own', () => {
    const sources = [read('web/views/ChatView.tsx'), read('web/components/AiTools.tsx')];
    const purple = sources.flatMap((s) => s.match(/'[^']*(?:from-\[#7b68ff\]|bg-\[#6350f0\])[^']*'/g) ?? []);
    expect(purple.length).toBe(3);
    for (const cls of purple) expect(cls).toContain('bubble-own');
  });
});
