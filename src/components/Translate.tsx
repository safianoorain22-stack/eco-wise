import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../data/translations';

interface TranslateProps {
  children: string;
  lang: Language;
}

// Global client-side cache for dynamic translations
// keyed by: language + "||" + originalText -> translatedText
const translationCache: Record<string, string> = (() => {
  try {
    const saved = localStorage.getItem('ecowise_dynamic_translations');
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
})();

const saveCache = () => {
  try {
    localStorage.setItem('ecowise_dynamic_translations', JSON.stringify(translationCache));
  } catch {}
};

export const translateTextOnTheFly = async (text: string, targetLang: Language): Promise<string> => {
  if (!text || text.trim() === '' || targetLang === 'en') return text;
  
  // 1. Check if the text matches any key in static translations
  const staticTransl = translations[targetLang]?.[text] || translations[targetLang]?.[text.charAt(0).toLowerCase() + text.slice(1)];
  if (staticTransl) return staticTransl;

  // 2. Check client-side memory/localStorage cache
  const cacheKey = `${targetLang}||${text}`;
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  // 3. Fetch from our backend translation API
  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLang })
    });
    if (response.ok) {
      const data = await response.json();
      if (data.translatedText) {
        translationCache[cacheKey] = data.translatedText;
        saveCache();
        return data.translatedText;
      }
    }
  } catch (err) {
    console.warn("Dynamic translation failed for text:", text, err);
  }
  return text;
};

export const Translate: React.FC<TranslateProps> = ({ children, lang }) => {
  const [translated, setTranslated] = useState<string>(() => {
    if (lang === 'en') return children;
    const staticTransl = translations[lang]?.[children] || translations[lang]?.[children.charAt(0).toLowerCase() + children.slice(1)];
    if (staticTransl) return staticTransl;

    const cacheKey = `${lang}||${children}`;
    return translationCache[cacheKey] || children;
  });

  useEffect(() => {
    if (lang === 'en') {
      setTranslated(children);
      return;
    }

    let isMounted = true;
    const cacheKey = `${lang}||${children}`;

    // First check static translation
    const staticTransl = translations[lang]?.[children] || translations[lang]?.[children.charAt(0).toLowerCase() + children.slice(1)];
    if (staticTransl) {
      setTranslated(staticTransl);
      return;
    }

    if (translationCache[cacheKey]) {
      setTranslated(translationCache[cacheKey]);
      return;
    }

    // If not cached, fetch on-the-fly
    translateTextOnTheFly(children, lang).then(res => {
      if (isMounted) {
        setTranslated(res);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [children, lang]);

  return <>{translated}</>;
};

export function useAutoTranslate(text: string, lang: Language): string {
  const [translated, setTranslated] = useState<string>(() => {
    if (lang === 'en') return text;
    const staticTransl = translations[lang]?.[text] || translations[lang]?.[text.charAt(0).toLowerCase() + text.slice(1)];
    if (staticTransl) return staticTransl;

    const cacheKey = `${lang}||${text}`;
    return translationCache[cacheKey] || text;
  });

  useEffect(() => {
    let active = true;
    if (lang === 'en') {
      setTranslated(text);
      return;
    }
    translateTextOnTheFly(text, lang).then(res => {
      if (active) setTranslated(res);
    });
    return () => {
      active = false;
    };
  }, [text, lang]);

  return translated;
}
