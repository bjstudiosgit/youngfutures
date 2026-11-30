import React, { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AlertTriangle } from 'lucide-react';
import { OldhamMap } from './components/OldhamMap';

const API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  '';

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const hasValidKey =
    Boolean(API_KEY) &&
    API_KEY !== 'YOUR_API_KEY' &&
    API_KEY !== 'MY_GOOGLE_MAPS_KEY';

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  if (!hasValidKey) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-100 p-6 text-slate-900">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-amber-600 font-semibold">
            <AlertTriangle className="h-5 w-5" />
            <span>Google Maps API Key Required</span>
          </div>
          <p className="text-sm text-slate-600">
            Configure <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">VITE_GOOGLE_MAPS_API_KEY</code> in
            your environment secrets to load the Oldham boundary map.
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={API_KEY} version="weekly" language="en" region="GB">
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100">
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <main className="relative flex-1 min-h-0 w-full overflow-hidden">
          <OldhamMap />
        </main>
      </div>
    </APIProvider>
  );
}
