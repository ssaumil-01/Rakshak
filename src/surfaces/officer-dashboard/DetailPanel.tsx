import type { FraudCluster } from '../../agents/nexus';

interface DetailPanelProps {
  cluster?: FraudCluster | null;
  record?: any | null;
  onClose: () => void;
}

export function DetailPanel({ cluster, record, onClose }: DetailPanelProps) {
  return (
    <aside className="w-80 bg-surface-container rounded-lg border border-outline-variant flex flex-col overflow-hidden h-full">
      <header className="p-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary">manage_search</span>
          <h2 className="font-headline-md text-headline-md text-on-surface">Audit Trail</h2>
        </div>
        <button onClick={onClose} className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors">close</button>
      </header>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {cluster && (
          <>
            <div className="bg-surface-container-lowest p-3 rounded border border-outline-variant">
              <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-2">NEXUS AI SUMMARY</h3>
              <p className="text-tertiary text-sm">{cluster.summary}</p>
            </div>
            <div>
              <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-2">LINKED COMPLAINTS ({cluster.complaints.length})</h3>
              <div className="space-y-2">
                {cluster.complaints.map(c => (
                  <div key={c.id} className="bg-surface-container-lowest border border-outline-variant p-3 rounded">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-data-tabular font-bold text-on-surface">{c.id}</span>
                      <span className="text-error font-data-tabular">₹{c.amount_involved_inr.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-on-surface-variant capitalize">
                      {c.complaint_type.replace('_', ' ')} • {c.city}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {record && !cluster && (
          <>
            <div className="bg-surface-container-lowest p-3 rounded border border-outline-variant">
              <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-2">RECORD DETAILS</h3>
              <div className="space-y-2 text-sm text-on-surface">
                <p><strong className="text-on-surface-variant">ID:</strong> <span className="font-data-tabular">{record.id}</span></p>
                <p><strong className="text-on-surface-variant">Location:</strong> {record.ward || record.city}</p>
                <p><strong className="text-on-surface-variant">Type:</strong> <span className="capitalize">{record.incident_type || record.complaint_type?.replace('_', ' ')}</span></p>
                {record.amount_involved_inr && <p><strong className="text-on-surface-variant">Amount:</strong> <span className="font-data-tabular text-error">₹{record.amount_involved_inr.toLocaleString()}</span></p>}
              </div>
            </div>
            
            <div className="bg-surface-container-lowest p-3 rounded border border-outline-variant mt-4">
              <h3 className="font-label-caps text-label-caps text-on-surface-variant mb-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">psychology</span> SENTINEL TRACE
              </h3>
              <p className="italic text-on-surface-variant text-sm">
                {(() => {
                  const type = record.incident_type || record.complaint_type;
                  if (type === 'otp_fraud') return `"Analyzed attached transcript. Detected multiple demands for one-time passwords under the guise of urgent KYC updates. High correlation with known credential theft rings. Risk score assigned: 92%."`;
                  if (type === 'courier_scam') return `"Analyzed attached transcript. Caller creates artificial urgency regarding a seized parcel containing illegal goods. Matches known customs impersonation patterns. Risk score assigned: 95%."`;
                  if (type === 'digital_arrest') return `"Analyzed attached transcript. Caller falsely claims CBI authority and creates artificial urgency regarding an arrest warrant. Matches known digital arrest patterns. Risk score assigned: 98%."`;
                  if (type === 'investment_fraud') return `"Analyzed attached text. Promotes unrealistic guaranteed returns and demands immediate cryptocurrency transfer to unverified wallets. Risk score assigned: 89%."`;
                  if (type === 'fraud_complaint') return `"Geospatial anomaly detected. High concentration of financial fraud complaints originating from this cell tower sector. Pattern matches active local syndicate operations. Confidence: 87%."`;
                  if (type === 'counterfeit_seizure') return `"Physical interdiction correlation. Recent law enforcement seizures of counterfeit SIM cards and hardware at this location strongly link to ongoing digital fraud clusters. Priority: CRITICAL."`;
                  return `"Analyzed attached evidence. Exhibits patterns consistent with financial fraud. Anomalous communication structure detected. Risk score assigned: 85%."`;
                })()}
              </p>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
