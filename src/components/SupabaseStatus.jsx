import React from 'react'
import { appParams } from '@/lib/app-params'

export default function SupabaseStatus() {
  const hasSupabase = Boolean(appParams.supabaseUrl && appParams.supabaseAnonKey);
  if (hasSupabase) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-50 border-b border-yellow-200 text-yellow-900 text-sm">
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
        <div>Supabase is not configured — app will use local API / Base44 fallbacks.</div>
        <div>
          <a href="/SUPABASE_SETUP.md" target="_blank" rel="noreferrer" className="underline">Setup</a>
        </div>
      </div>
    </div>
  )
}
