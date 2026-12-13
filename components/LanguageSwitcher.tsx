'use client'

import { useI18n } from './I18nProvider'
import { useState, useRef, useEffect } from 'react'

export default function LanguageSwitcher() {
  const { locale, setLocale } = useI18n()
  const [isOpen, setIsOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'zh', label: '中文' },
  ]

  const currentLang = languages.find(l => l.code === locale) || languages[0]

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div onKeyDown={event => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
        trigger.current?.focus()
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
    }} ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        ref={trigger}
        aria-expanded={isOpen}
        aria-label={locale === 'zh' ? '切换语言，当前为中文' : 'Change language, English selected'}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          minWidth: '44px',
          minHeight: '44px',
          padding: '0.35rem 0.6rem',
          border: '1px solid #e5e5e5',
          borderRadius: '6px',
          background: '#fff',
          cursor: 'pointer',
          fontSize: '0.8rem',
          color: '#666',
        }}
      >
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>
        </svg>
        <span>{currentLang.label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ marginLeft: '0.2rem' }}>
          <path d="M2.5 4L5 6.5L7.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '0.25rem',
          background: '#fff',
          border: '1px solid #e5e5e5',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          zIndex: 1000,
          minWidth: '120px',
        }}>
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLocale(lang.code as 'en' | 'zh')
                setIsOpen(false)
                trigger.current?.focus()
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                width: '100%',
                minHeight: '44px',
                padding: '0.6rem 0.75rem',
                border: 'none',
                background: locale === lang.code ? 'var(--accent-light)' : '#fff',
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: locale === lang.code ? 'var(--accent)' : '#333',
                textAlign: 'left',
              }}
            >

              <span>{lang.label}</span>
              {locale === lang.code && (
                <span style={{ marginLeft: 'auto', color: 'var(--accent)' }}>✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
