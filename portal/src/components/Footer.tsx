import { AUTHOR, BRAND, REPO_URL } from "../lib/brand";
import { href } from "../lib/route";
import { BrandMark } from "./TopNav";

export function Footer() {
  return (
    <footer className="border-t border-hair">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-10 sm:px-8">
        <a href={href("bench")} className="flex items-center gap-3">
          <BrandMark />
          <span>
            <span className="block text-[15px] font-medium text-ink">{BRAND}</span>
            <span className="block font-mono text-[12px] text-ink-3">CCNA Automation · 200-901 study portal</span>
          </span>
        </a>
        <div className="text-right">
          <div className="text-[14px] text-ink-2">
            Made by <span className="font-medium text-ink">{AUTHOR}</span>
          </div>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-mono text-[12px] text-ink-3 hover:text-teal-ink">
            View source on GitHub ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
