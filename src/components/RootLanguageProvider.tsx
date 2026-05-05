'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from './LanguageToggle';

export default function RootLanguageProvider({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Initialize language on first mount
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div>
      {children}
    </div>
  );
}
