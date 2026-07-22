import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import ForceGraph2D from 'react-force-graph-2d';
import { buildNexusGraph } from '../../agents/nexus';
import type { FraudCluster } from '../../agents/nexus';
import { buildAtlasMap } from '../../agents/atlas';
import type { GeoPoint } from '../../agents/atlas';
import complaintsData from '../../data/complaints.json';
import { DetailPanel } from './DetailPanel';
import { DashboardLayout } from '../../components/DashboardLayout';

import { useAppContext } from '../../context/AppContext';

type ActiveSection = 'nexus' | 'atlas' | 'alerts' | null;

export function OfficerDashboard({ onNavigate }: { onNavigate: (surface: string) => void }) {
  const { alerts } = useAppContext();
  const [clusters, setClusters] = useState<FraudCluster[]>([]);
  const [graphData, setGraphData] = useState<{ nodes: any[], links: any[] }>({ nodes: [], links: [] });
  const [geoPoints, setGeoPoints] = useState<GeoPoint[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>([28.6139, 77.2090]);

  const [selectedCluster, setSelectedCluster] = useState<FraudCluster | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  // Which section is currently active/lit (persists until another button is clicked)
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);
  // Which section is currently pulsing (only for 3s after click)
  const [glowingSection, setGlowingSection] = useState<ActiveSection>(null);
  const glowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [maximizedSection, setMaximizedSection] = useState<'atlas' | 'nexus' | null>(null);

  // Refs for scrolling to sections
  const atlasRef = useRef<HTMLElement>(null);
  const nexusRef = useRef<HTMLElement>(null);
  const alertsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    async function loadData() {
      const nexusOut = await buildNexusGraph();
      setClusters(nexusOut.clusters);

      const gData = {
        nodes: nexusOut.allNodes.map(n => ({ id: n.id, group: n.group, label: n.label, type: n.type })),
        links: nexusOut.allEdges.map(e => ({ source: e.source, target: e.target }))
      };
      setGraphData(gData);

      const atlasOut = buildAtlasMap();
      
      // Combine original map points with NEW reports (those not already in geoPoints)
      const existingIds = new Set(atlasOut.points.map(p => p.id));
      const newAlerts = alerts.filter(a => !existingIds.has(a.id));
      
      const newGeoPoints = newAlerts.map((a) => ({ 
        id: a.id, 
        lat: a.location?.lat || (28.6 + (Math.random() * 0.1 - 0.05)), // slight jitter for new points
        lng: a.location?.lng || (77.2 + (Math.random() * 0.1 - 0.05)), 
        incident_type: (a as any).complaint_type || a.type || 'unknown_fraud', 
        ward: (a as any).city || 'Reported Location',
        reported_at: a.date || new Date().toISOString()
      }));
      
      const allGeoPoints = [...atlasOut.points, ...newGeoPoints];
      setGeoPoints(allGeoPoints as any);
      setMapCenter(atlasOut.center);
    }
    loadData();
  }, [alerts]);

  // Click handler: switch active section, start 3s glow, then settle to steady lit state
  const highlightSection = (section: NonNullable<ActiveSection>) => {
    setActiveSection(section);
    setGlowingSection(section);
    if (glowTimerRef.current) clearTimeout(glowTimerRef.current);
    glowTimerRef.current = setTimeout(() => setGlowingSection(null), 3000);
    const refMap: Record<NonNullable<ActiveSection>, React.RefObject<HTMLElement | null>> = {
      atlas:  atlasRef,
      nexus:  nexusRef,
      alerts: alertsRef,
    };
    refMap[section].current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // Returns the border/shadow class for a section based on active + glow state
  const sectionClass = (section: NonNullable<ActiveSection>) => {
    if (glowingSection === section) return 'section-highlighted'; // pulsing glow
    if (activeSection === section)  return 'section-lit';          // steady lit border
    return 'border-outline-variant';
  };


  const handleSearch = (query: string) => {
    if (!query) return;
    const cleanQuery = query.trim().toUpperCase();
    
    const foundComplaint = complaintsData.find(c => c.id.toUpperCase() === cleanQuery);
    if (foundComplaint) {
      setSelectedRecord(foundComplaint);
      setSelectedCluster(null);
      return;
    }

    const foundGeo = geoPoints.find(g => g.id.toUpperCase() === cleanQuery);
    if (foundGeo) {
      setSelectedRecord(foundGeo);
      setSelectedCluster(null);
      return;
    }

    setSelectedRecord({ isNotFound: true, query: cleanQuery });
    setSelectedCluster(null);
  };

  return (
    <DashboardLayout
      currentSurface="officer"
      onNavigate={onNavigate}
      activeSection={activeSection}
      onSectionClick={highlightSection}
      onSearch={handleSearch}
    >
      <style>{`
        @keyframes highlight-pulse {
          0%, 100% { box-shadow: 0 0 0 2px rgba(173,198,255,0.35), 0 0 24px 4px rgba(173,198,255,0.12); }
          50%       { box-shadow: 0 0 0 2px rgba(173,198,255,0.6),  0 0 32px 8px rgba(173,198,255,0.25); }
        }
        .section-highlighted {
          border-color: #adc6ff !important;
          animation: highlight-pulse 0.8s ease-in-out infinite;
        }
        .section-lit {
          border-color: #adc6ff !important;
          box-shadow: 0 0 0 1px rgba(173,198,255,0.2);
        }
      `}</style>

      {/* Main Canvas */}
      <div className="flex h-full p-3 gap-3">
        {/* Left Column: Atlas & Nexus */}
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">

          {/* Atlas Map Zone (Top) */}
          {maximizedSection !== 'nexus' && (
            <section
              ref={atlasRef}
              className={`${maximizedSection === 'atlas' ? 'flex-1' : 'flex-[1.2]'} bg-surface-container rounded-lg border relative overflow-hidden group ${sectionClass('atlas')}`}
            >
            <div className="absolute top-3 left-3 z-[400] flex flex-col gap-2">
              <div className="bg-surface-container-highest/90 backdrop-blur-sm border border-outline-variant p-2 rounded flex flex-col gap-1 pointer-events-none">
                <span className="font-label-caps text-label-caps text-on-surface-variant">GEOSPATIAL INTEL</span>
                <h2 className="font-headline-md text-headline-md text-on-surface">Atlas Heatmap</h2>
              </div>
              <div className="flex gap-1 pointer-events-auto">
                <span className="bg-error/20 border border-error/50 px-2 py-0.5 rounded text-[10px] font-bold text-error flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-error"></span> HIGH RISK
                </span>
                <span className="bg-surface-container-highest/80 px-2 py-0.5 rounded text-[10px] font-bold text-on-surface-variant">SAT: ACTIVE</span>
              </div>
            </div>

            {/* Atlas Map Controls (Top Right) */}
            <div className="absolute top-3 right-3 z-[2000]">
              <button 
                onClick={() => setMaximizedSection(prev => prev === 'atlas' ? null : 'atlas')}
                className="bg-surface-container-highest/90 hover:bg-surface-bright p-2 border border-outline-variant rounded text-on-surface-variant transition-colors flex items-center justify-center shadow-md backdrop-blur-sm pointer-events-auto"
                title={maximizedSection === 'atlas' ? "Minimize" : "Maximize"}
              >
                <span className="material-symbols-outlined text-[18px] leading-none">{maximizedSection === 'atlas' ? 'close_fullscreen' : 'open_in_full'}</span>
              </button>
            </div>

            <div className="absolute inset-0 z-0">
              {geoPoints.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center bg-surface-container-lowest z-10">
                  <div className="text-on-surface-variant flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-4xl opacity-50">map</span>
                    <p className="font-medium text-sm">No spatial data available</p>
                  </div>
                </div>
              ) : null}
              <MapContainer center={mapCenter} zoom={11} style={{ height: '100%', width: '100%', background: '#031427' }} zoomControl={false}>
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                />
                {geoPoints.map((gp) => (
                  <CircleMarker
                    key={gp.id}
                    center={[gp.lat, gp.lng]}
                    radius={8}
                    fillColor="#ffb4ab"
                    color="#ffb4ab"
                    weight={1}
                    fillOpacity={0.6}
                    eventHandlers={{ click: () => setSelectedRecord(gp) }}
                  >
                    <Popup className="text-black">
                      <strong>{gp.id}</strong><br/>
                      {gp.incident_type}<br/>
                      {gp.ward}
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          </section>
          )}

          {/* Nexus Graph Zone (Bottom) */}
          {maximizedSection !== 'atlas' && (
            <section
              ref={nexusRef}
              className={`flex-1 bg-surface-container rounded-lg border relative overflow-hidden flex flex-col ${sectionClass('nexus')}`}
            >
            <header className="p-3 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">hub</span>
                <h2 className="font-headline-md text-headline-md text-on-surface">Entity Nexus Graph</h2>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-label-caps text-on-surface-variant">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-secondary"></span> NODE: ACCT</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-tertiary"></span> NODE: IP</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-error"></span> RISK: HIGH</span>
                <div className="h-4 w-px bg-outline-variant mx-1"></div>
                <button 
                  onClick={() => setMaximizedSection(prev => prev === 'nexus' ? null : 'nexus')}
                  className="hover:text-primary transition-colors flex items-center justify-center"
                  title={maximizedSection === 'nexus' ? "Minimize" : "Maximize"}
                >
                  <span className="material-symbols-outlined text-[16px] leading-none">{maximizedSection === 'nexus' ? 'close_fullscreen' : 'open_in_full'}</span>
                </button>
              </div>
            </header>
            <div className="flex-1 bg-[#030912] relative overflow-hidden">
              {graphData.nodes.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center bg-surface-container-lowest z-10">
                  <div className="text-on-surface-variant flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-4xl opacity-50">hub</span>
                    <p className="font-medium text-sm">No network nodes detected</p>
                  </div>
                </div>
              ) : null}
              <ForceGraph2D
                graphData={graphData}
                nodeColor={node => {
                  if (node.group === 0) return '#69707d';
                  const colors = ['#ffb690', '#ffb4ab', '#adc6ff', '#c3c6d3'];
                  return colors[(node.group as number) % colors.length];
                }}
                nodeRelSize={6}
                linkColor={() => '#334155'}
                onNodeClick={(node) => {
                  if (node.group > 0) {
                    const cluster = clusters.find(c => c.clusterId === node.group);
                    if (cluster) setSelectedCluster(cluster);
                  }
                }}
              />
              <div className="absolute bottom-4 left-4 bg-surface-container-highest/80 p-2 border border-outline-variant rounded flex flex-col gap-1 text-[11px] pointer-events-none">
                <span className="text-on-surface-variant">NODES DETECTED: {graphData.nodes.length}</span>
                <span className="text-on-surface-variant">CLUSTERS: {clusters.length}</span>
                <span className="text-error font-bold">CROSS-DEVICE ANOMALIES: 4</span>
              </div>
            </div>
          </section>
          )}
        </div>

        {/* Right Column: Alerts Feed | Detail Panel */}
        {selectedCluster || selectedRecord ? (
          <div className="w-80 border-l border-outline-variant bg-surface-container-low pl-3">
            {selectedRecord?.isNotFound ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 text-error">search_off</span>
                <p className="font-headline-md text-on-surface mb-1">No such case ID found</p>
                <p className="text-sm">We couldn't find any records matching "{selectedRecord.query}".</p>
                <button 
                  onClick={() => setSelectedRecord(null)}
                  className="mt-4 px-4 py-2 border border-outline-variant rounded hover:bg-surface-bright transition-colors text-xs font-label-caps"
                >
                  CLEAR SEARCH
                </button>
              </div>
            ) : (
              <DetailPanel
                cluster={selectedCluster}
                record={selectedRecord}
                onClose={() => { setSelectedCluster(null); setSelectedRecord(null); }}
              />
            )}
          </div>
        ) : (
          <aside
            ref={alertsRef}
            className={`w-80 bg-surface-container rounded-lg border flex flex-col overflow-hidden ${sectionClass('alerts')}`}
          >
            <header className="p-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-error">warning</span>
                <h2 className="font-headline-md text-headline-md">Alerts Feed</h2>
              </div>
              <span className="bg-error-container text-on-error-container px-2 py-0.5 rounded-full font-label-caps text-[10px]">NEW</span>
            </header>
            <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
              {alerts.map((alert, i) => {
                const typeStr = (alert as any).complaint_type || alert.type || 'Unknown';
                const cityStr = (alert as any).city || 'Reported Location';
                const score = alert.risk_score || (95 - (i * 8));
                const isHighRisk = score >= 75;
                
                return (
                  <div key={alert.id} onClick={() => setSelectedRecord(alert)} className="bg-surface-container-lowest border border-outline-variant p-3 rounded hover:border-secondary transition-all cursor-pointer group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex flex-col">
                        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">CASE ID: {alert.id}</span>
                        <span className="font-data-tabular text-sm font-bold text-on-surface capitalize">{typeStr.replace('_', ' ')}</span>
                      </div>
                      <div className={`${isHighRisk ? 'bg-error/10 text-error border-error/20' : 'bg-secondary/10 text-secondary border-secondary/20'} px-2 py-1 rounded border flex flex-col items-center`}>
                        <span className="text-[14px] font-bold leading-none">{score}%</span>
                        <span className="text-[8px] font-bold">RISK</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-on-surface-variant mb-3">
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">location_on</span> {cityStr}</span>
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">schedule</span> {i === 0 ? 'Just now' : `${i * 2 + 1}m ago`}</span>
                    </div>
                    <div className="w-full py-1.5 bg-secondary-container text-on-secondary-container font-label-caps text-label-caps rounded-lg flex items-center justify-center gap-2">
                      REVIEW CASE <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </DashboardLayout>
  );
}
