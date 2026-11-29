/**
 * 版本檢查：手機瀏覽器的分頁常常幾天都不重新載入，會一直跑舊版前端；
 * 後端一改（例如上傳必須填描述），舊前端就會直接出錯。
 * 這裏比對建置時寫進程式的版本號與伺服器上的 /version.json，不同就提示重新整理。
 */
declare const __HUSH_BUILD__: string | undefined;

export const BUILD_ID: string = typeof __HUSH_BUILD__ === 'string' ? __HUSH_BUILD__ : 'dev';

/** version.json 的內容是否代表伺服器上已經是另一個版本。 */
export function isOutdated(current: string, remote: unknown): boolean {
  if (!current || current === 'dev') return false;
  const build = (remote as { build?: unknown } | null)?.build;
  return typeof build === 'string' && build.length > 0 && build !== current;
}

/** 向伺服器確認是否有新版本；網路錯誤或開發模式（沒有 version.json）都當作沒有。 */
export async function checkForUpdate(fetcher: typeof fetch = fetch): Promise<boolean> {
  try {
    const response = await fetcher('/version.json', { cache: 'no-store', credentials: 'same-origin' });
    if (!response.ok) return false;
    return isOutdated(BUILD_ID, await response.json());
  } catch {
    return false;
  }
}
