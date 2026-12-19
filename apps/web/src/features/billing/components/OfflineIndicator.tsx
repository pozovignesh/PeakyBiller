import './OfflineIndicator.scss';
import React, { useState } from 'react';
import { CloudOff, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useBillingStore } from '@/features/billing/services/billingStore';

export const OfflineIndicator: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    effectiveOnline,
    simulatedOffline,
    setSimulatedOffline,
    syncQueue,
    syncPendingQueue,
  } = useBillingStore();
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncPendingQueue();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setSimulatedOffline(!simulatedOffline)}
        title={
          simulatedOffline
            ? 'Offline simulation active. Click to go online.'
            : 'Click to test offline-first mode'
        }
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
          effectiveOnline
            ? 'bg-emerald-50 text-[#00A859] border border-emerald-200 hover:bg-emerald-100'
            : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
        }`}
      >
        {effectiveOnline ? (
          <Wifi className="h-3.5 w-3.5" />
        ) : (
          <WifiOff className="h-3.5 w-3.5" />
        )}
        <span>{effectiveOnline ? 'Online' : 'Offline Mode'}</span>
      </button>

      {syncQueue.length > 0 && (
        <button
          type="button"
          onClick={handleSync}
          disabled={!effectiveOnline || syncing}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {effectiveOnline ? (
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          ) : (
            <CloudOff className="h-3.5 w-3.5" />
          )}
          <span>
            {syncQueue.length} {compact ? 'queued' : 'pending sync'}
          </span>
        </button>
      )}
    </div>
  );
};
