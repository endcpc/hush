import { useEffect, useState } from 'react';
import { checkForUpdate } from '../lib/version';

const CHECK_EVERY_MS = 10 * 60 * 1000;

/** 伺服器有新版本時在畫面頂端提示重新整理。回到分頁、視窗取得焦點時，以及每 10 分鐘檢查一次。 */
export function UpdateBanner() {
  const [outdated, setOutdated] = useState(false);

  useEffect(() => {
    if (outdated) return;
    let cancelled = false;
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      void checkForUpdate().then((result) => {
        if (result && !cancelled) setOutdated(true);
      });
    };
    check();
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    window.addEventListener('pageshow', check);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
      window.removeEventListener('pageshow', check);
    };
  }, [outdated]);

  if (!outdated) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <div className="flex max-w-md items-center gap-3 rounded-2xl border border-[#7c6cff]/30 bg-[#151229]/95 px-4 py-2.5 text-[13px] text-white/90 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <span>Hush 已更新，重新整理後才能正常使用新功能。</span>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="shrink-0 rounded-xl bg-[#7c6cff] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#8b7dff]"
        >
          重新整理
        </button>
      </div>
    </div>
  );
}
