"use client";

import { useRouter } from "next/navigation";

export const MOBILE_KEY = "insurax-mobile";

/** Footer shortcut: carries the number to the quote form without putting it in the URL. */
export function QuickQuote() {
  const router = useRouter();
  return (
    <form
      className="flex h-16 w-full max-w-[520px] items-center rounded-full bg-white p-1 text-ink focus-within:ring-3 focus-within:ring-[#7fa4ff]"
      onSubmit={(e) => {
        e.preventDefault();
        const mobile = String(new FormData(e.currentTarget).get("mobile") ?? "");
        try {
          sessionStorage.setItem(MOBILE_KEY, mobile);
        } catch {
          // Storage blocked: the visitor simply types the number again.
        }
        router.push("/quote");
      }}
    >
      <label htmlFor="quick-mobile" className="sr-only">Mobile number</label>
      <input id="quick-mobile" name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="Your mobile number" className="min-w-0 flex-1 bg-transparent px-6 text-[17px] outline-none placeholder:text-ink/65" />
      <button className="h-full shrink-0 rounded-full bg-blue px-6 text-[17px] text-white transition-colors hover:bg-navy sm:px-10">Get a Quote</button>
    </form>
  );
}
