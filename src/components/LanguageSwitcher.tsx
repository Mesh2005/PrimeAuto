"use client";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

/*
 * Translates the whole site into any language Google Translate offers.
 * Google's script loads only when a visitor opens the list, or when they already picked a language
 * on an earlier page (the choice is kept in Google's own `googtrans` cookie). Google's own bar and
 * pop-ups are hidden in globals.css, so only this button shows.
 */

type Lang = { code: string; name: string; native: string };
type GoogleTranslate = { translate: { TranslateElement: new (options: object, id: string) => unknown } };
declare global {
  interface Window {
    google?: GoogleTranslate;
    primeTranslateInit?: () => void;
  }
}

const HOLDER = "google_translate_element";
const ENGLISH: Lang = { code: "en", name: "English", native: "English" };

/** Each language in English and in its own words, whatever language the visitor's browser uses. */
function describe(code: string, fallback: string): Lang {
  const say = (locale: string) => {
    try {
      const name = new Intl.DisplayNames([locale], { type: "language" }).of(code);
      return name && name !== code ? name : undefined;
    } catch {
      return undefined;
    }
  };
  const name = say("en") ?? fallback;
  const native = say(code) ?? name;
  return { code, name, native: native.charAt(0).toLocaleUpperCase(code) + native.slice(1) };
}

const chosenLanguage = () => document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/)?.[1] ?? "en";

function clearChoice() {
  const gone = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  const host = location.hostname;
  document.cookie = gone;
  document.cookie = `${gone}; domain=${host}`;
  document.cookie = `${gone}; domain=.${host.split(".").slice(-2).join(".")}`;
}

/**
 * Google Translate swaps page text for its own nodes, which makes React fail when it later updates
 * that text. Letting those two DOM calls skip nodes that have moved keeps the site working while translated.
 */
function shieldReactFromTranslation() {
  const proto = Node.prototype as Node & { __shielded?: boolean };
  if (proto.__shielded) return;
  proto.__shielded = true;
  const remove = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T) {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null) {
    if (ref && ref.parentNode !== this) return node;
    return insert.call(this, node, ref) as T;
  };
}

let loading: Promise<void> | undefined;
function loadGoogle() {
  shieldReactFromTranslation();
  return (loading ??= new Promise<void>((resolve, reject) => {
    window.primeTranslateInit = () => {
      new window.google!.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, HOLDER);
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://translate.google.com/translate_a/element.js?cb=primeTranslateInit";
    script.async = true;
    script.onerror = () => {
      loading = undefined;
      reject(new Error("Google Translate did not load"));
    };
    document.body.appendChild(script);
  }));
}

/** Google fills its hidden list a moment after it loads. */
function googleSelect(): Promise<HTMLSelectElement> {
  return new Promise((resolve, reject) => {
    let tries = 0;
    const look = () => {
      const select = document.querySelector<HTMLSelectElement>(`#${HOLDER} select`);
      if (select && select.options.length > 1) return resolve(select);
      if (++tries > 100) return reject(new Error("No language list"));
      setTimeout(look, 100);
    };
    look();
  });
}

/**
 * Hides page text (see `html.translating` in globals.css) until Google has finished swapping it:
 * Google has marked the page as translated, the page's English text has changed, and it has stopped changing.
 * Never longer than 3.5 s.
 */
let settleTimer: ReturnType<typeof setTimeout> | undefined;
function fadeUntilTranslated() {
  const root = document.documentElement;
  root.classList.add("translating");
  clearTimeout(settleTimer);
  let quiet: ReturnType<typeof setTimeout> | undefined;
  const text = () => document.querySelector("main")?.innerText ?? "";
  const english = text();
  const done = () => {
    watcher.disconnect();
    clearTimeout(quiet);
    clearTimeout(settleTimer);
    root.classList.remove("translating");
  };
  const check = () => {
    if (!/translated-(ltr|rtl)/.test(root.className)) return;
    clearTimeout(quiet);
    if (english && text() === english) return;
    quiet = setTimeout(done, 250);
  };
  const watcher = new MutationObserver(check);
  watcher.observe(root, { attributes: true, attributeFilter: ["class"] });
  watcher.observe(document.body, { childList: true, subtree: true, characterData: true });
  check();
  settleTimer = setTimeout(done, 3500);
}

export function LanguageSwitcher() {
  const path = usePathname();
  const firstPath = useRef(path);
  const [open, setOpen] = useState(false);
  const [langs, setLangs] = useState<Lang[]>([]);
  const [current, setCurrent] = useState("en");
  const [query, setQuery] = useState("");
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);

  async function ready() {
    try {
      await loadGoogle();
      const select = await googleSelect();
      const list = [...select.options].filter((o) => o.value).map((o) => describe(o.value, o.text));
      setLangs(list.sort((a, b) => a.name.localeCompare(b.name)));
      setFailed(false);
      return select;
    } catch {
      setFailed(true);
    }
  }

  // Someone who picked a language on an earlier page sees this page in it too.
  useEffect(() => {
    const code = chosenLanguage();
    setCurrent(code);
    if (code === "en") return document.documentElement.classList.remove("translating");
    fadeUntilTranslated();
    ready().then((select) => !select && document.documentElement.classList.remove("translating"));
  }, []);

  // A new page's text arrives in English; fade it in once Google has translated it.
  useEffect(() => {
    if (path === firstPath.current) return;
    firstPath.current = path;
    if (chosenLanguage() !== "en") fadeUntilTranslated();
  }, [path]);

  useEffect(() => {
    if (!open) return;
    if (!langs.length) ready();
    search.current?.focus();
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function choose(code: string) {
    setOpen(false);
    setQuery("");
    if (code === current) return;
    document.documentElement.classList.add("translating");
    if (code === "en") {
      clearChoice();
      location.reload();
      return;
    }
    setCurrent(code);
    document.cookie = `googtrans=/en/${code}; path=/`;
    fadeUntilTranslated();
    const select = await ready();
    if (!select) return location.reload();
    select.value = code;
    select.dispatchEvent(new Event("change"));
    // If Google has not started within a couple of seconds, a reload applies the saved choice.
    setTimeout(() => {
      if (!/translated-(ltr|rtl)/.test(document.documentElement.className)) location.reload();
    }, 2500);
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [ENGLISH, ...langs.filter((l) => l.code !== "en")].filter((l) => !q || l.name.toLowerCase().includes(q) || l.native.toLowerCase().includes(q) || l.code.toLowerCase().startsWith(q));
  }, [langs, query]);
  const currentName = (langs.find((l) => l.code === current) ?? describe(current, current)).name;

  return (
    <div ref={box} className="notranslate relative" translate="no">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls="language-list"
        onClick={() => setOpen(!open)}
        className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1.5 font-semibold text-navy hover:bg-ice sm:px-2"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        <span className="text-sm uppercase max-sm:hidden">{current.split("-")[0]}</span>
        <span className="sr-only">Language: {currentName}. Change language</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white p-2 shadow-xl shadow-deep/15">
          <label htmlFor="language-search" className="sr-only">Search languages</label>
          <input
            ref={search}
            id="language-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search languages"
            autoComplete="off"
            className="field mb-2 py-2"
          />
          <ul id="language-list" role="listbox" aria-label="Languages" className="max-h-80 overflow-y-auto overscroll-contain">
            {shown.map((l) => (
              <li key={l.code} role="option" aria-selected={l.code === current}>
                <button
                  type="button"
                  onClick={() => choose(l.code)}
                  className="flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-ink hover:bg-ice aria-selected:font-semibold"
                >
                  <span lang={l.code} className={l.code === current ? "font-semibold text-mid" : undefined}>
                    {l.native}
                    {l.native !== l.name && <span lang="en" className="ml-1.5 text-sm font-normal text-muted">· {l.name}</span>}
                  </span>
                  {l.code === current && <span aria-hidden className="text-mid">✓</span>}
                </button>
              </li>
            ))}
            {!langs.length && !failed && <li className="px-3 py-2 text-muted">Loading languages…</li>}
            {failed && <li className="px-3 py-2 text-muted">Couldn’t load languages. Check your connection and try again.</li>}
            {langs.length > 0 && shown.length === 0 && <li className="px-3 py-2 text-muted">No language matches “{query}”.</li>}
          </ul>
          <p className="mt-2 border-t border-line px-3 pt-2 text-xs text-muted">Translated by Google. Some wording may not be exact.</p>
        </div>
      )}
      <div id={HOLDER} aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden" />
    </div>
  );
}
