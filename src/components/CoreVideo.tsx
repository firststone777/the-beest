import { coreVideoUrl, type CoreCircuit } from '../services/core';

/** Il video di un circuito core, con il timer già dentro. */
export function CoreVideo({ circuit, maxHeight = '78vh' }: { circuit: CoreCircuit; maxHeight?: string }) {
  return (
    // key: cambiando circuito il lettore riparte da zero
    <video
      key={circuit.id}
      src={coreVideoUrl(circuit.id)}
      controls
      playsInline
      preload="metadata"
      width="720"
      height="1280"
      aria-label={`Video del circuito ${circuit.name}`}
      style={{ width: '100%', height: 'auto', maxHeight, borderRadius: 'var(--radius)', background: '#0b0a07' }}
    />
  );
}
