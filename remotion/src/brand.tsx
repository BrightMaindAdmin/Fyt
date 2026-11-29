// Whyre house style: palette tokens and the iso-kit CSS retint. Shared by every episode (see DESIGN.md).
import React from 'react';
import * as k from './iso/iso-kit';

// ---------- palette (locked 29 Nov 2026; DESIGN.md is the source of truth)
export const CUT = {
  page: '#072A2F', teal: '#0B3A40', bone: '#E8F3EE', amber: '#FFB020', sand: '#D8C7A0', scan: '#04191C', mid: '#8FB3AD', lo: '#4F7A76',
};

const CSS = `${k.ISO_CSS}
.iso.cut{--anatomy-page:#072a2f;--anatomy-card:#0b3a40;--anatomy-paper:#0b3a40;--anatomy-face:#0f4a52;--anatomy-top:#0f4a52;
--anatomy-shade-0:#082f34;--anatomy-shade-1:#09343a;--anatomy-shade-2:#0a383e;--anatomy-shade-3:#0b3d43;--anatomy-lit-top:#ffb020;--anatomy-lit-shade:#d48a0c;
--anatomy-hi:#e8f3ee;--anatomy-mid:#8fb3ad;--anatomy-lo:#4f7a76;--anatomy-faint:#2c5a5e;--anatomy-lit:#ffb020;--anatomy-dot:#e8f3ee;--anatomy-halo:#021012;--anatomy-weight:2.4px}
.iso.cut .iso-halo{filter:blur(18px);transform:translateY(8px)}`;
export const IsoStyle: React.FC = () => <style>{CSS}</style>;
