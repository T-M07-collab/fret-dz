'use client';
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet marker icons in Next.js
delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pickupIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const deliveryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

// ============================================================
// GPS coordinates for all 58 Algerian wilayas (capital cities)
// ============================================================
export const WILAYA_COORDS: Record<number, { lat: number; lng: number; name: string }> = {
  1:  { lat: 27.8744,  lng: -0.2842,  name: 'Adrar' },
  2:  { lat: 36.1653,  lng: 1.3331,   name: 'Chlef' },
  3:  { lat: 33.8003,  lng: 2.8654,   name: 'Laghouat' },
  4:  { lat: 35.9256,  lng: 7.1128,   name: 'Oum El Bouaghi' },
  5:  { lat: 35.5548,  lng: 6.1741,   name: 'Batna' },
  6:  { lat: 36.7509,  lng: 5.0564,   name: 'Béjaïa' },
  7:  { lat: 34.8500,  lng: 5.7300,   name: 'Biskra' },
  8:  { lat: 31.6167,  lng: -2.2167,  name: 'Béchar' },
  9:  { lat: 36.4803,  lng: 2.8277,   name: 'Blida' },
  10: { lat: 36.3753,  lng: 3.9003,   name: 'Bouira' },
  11: { lat: 22.7853,  lng: 5.5228,   name: 'Tamanrasset' },
  12: { lat: 35.4042,  lng: 8.1194,   name: 'Tébessa' },
  13: { lat: 34.8780,  lng: -1.3150,  name: 'Tlemcen' },
  14: { lat: 35.3706,  lng: 1.3222,   name: 'Tiaret' },
  15: { lat: 36.7169,  lng: 4.0497,   name: 'Tizi Ouzou' },
  16: { lat: 36.7538,  lng: 3.0588,   name: 'Alger' },
  17: { lat: 34.6700,  lng: 3.2600,   name: 'Djelfa' },
  18: { lat: 36.8206,  lng: 5.7658,   name: 'Jijel' },
  19: { lat: 36.1898,  lng: 5.4108,   name: 'Sétif' },
  20: { lat: 34.8300,  lng: 0.1500,   name: 'Saïda' },
  21: { lat: 36.8769,  lng: 6.9067,   name: 'Skikda' },
  22: { lat: 35.1897,  lng: -0.6314,  name: 'Sidi Bel Abbès' },
  23: { lat: 36.9000,  lng: 7.7667,   name: 'Annaba' },
  24: { lat: 36.4628,  lng: 7.4272,   name: 'Guelma' },
  25: { lat: 36.3650,  lng: 6.6147,   name: 'Constantine' },
  26: { lat: 36.2638,  lng: 2.7539,   name: 'Médéa' },
  27: { lat: 35.9333,  lng: 0.0833,   name: 'Mostaganem' },
  28: { lat: 35.7069,  lng: 4.5408,   name: "M'Sila" },
  29: { lat: 35.3958,  lng: 0.1400,   name: 'Mascara' },
  30: { lat: 31.9500,  lng: 5.3347,   name: 'Ouargla' },
  31: { lat: 35.6911,  lng: -0.6417,  name: 'Oran' },
  32: { lat: 33.6833,  lng: 1.0167,   name: 'El Bayadh' },
  33: { lat: 26.5000,  lng: 8.4667,   name: 'Illizi' },
  34: { lat: 36.0731,  lng: 4.7631,   name: 'Bordj Bou Arréridj' },
  35: { lat: 36.7364,  lng: 3.4772,   name: 'Boumerdès' },
  36: { lat: 36.7669,  lng: 8.3133,   name: 'El Tarf' },
  37: { lat: 27.6742,  lng: -8.1389,  name: 'Tindouf' },
  38: { lat: 35.6064,  lng: 1.8228,   name: 'Tissemsilt' },
  39: { lat: 33.3683,  lng: 6.8633,   name: 'El Oued' },
  40: { lat: 35.4353,  lng: 7.1439,   name: 'Khenchela' },
  41: { lat: 36.2864,  lng: 7.9519,   name: 'Souk Ahras' },
  42: { lat: 36.5906,  lng: 2.4697,   name: 'Tipaza' },
  43: { lat: 36.4503,  lng: 6.2678,   name: 'Mila' },
  44: { lat: 36.2644,  lng: 1.9656,   name: 'Aïn Defla' },
  45: { lat: 33.2669,  lng: -0.3119,  name: 'Naâma' },
  46: { lat: 35.2994,  lng: -1.1383,  name: 'Aïn Témouchent' },
  47: { lat: 32.4900,  lng: 3.6700,   name: 'Ghardaïa' },
  48: { lat: 35.7378,  lng: 0.5569,   name: 'Relizane' },
  49: { lat: 29.2639,  lng: 0.2411,   name: 'Timimoun' },
  50: { lat: 21.3294,  lng: 0.9564,   name: 'Bordj Badji Mokhtar' },
  51: { lat: 34.4167,  lng: 5.0667,   name: 'Ouled Djellal' },
  52: { lat: 30.1289,  lng: -2.1583,  name: 'Béni Abbès' },
  53: { lat: 27.1978,  lng: 2.4806,   name: 'In Salah' },
  54: { lat: 19.5700,  lng: 5.7700,   name: 'In Guezzam' },
  55: { lat: 33.1000,  lng: 6.0667,   name: 'Touggourt' },
  56: { lat: 24.5542,  lng: 9.4842,   name: 'Djanet' },
  57: { lat: 33.9458,  lng: 5.9178,   name: "El M'Ghair" },
  58: { lat: 30.5833,  lng: 2.8667,   name: 'El Menia' },
};

// ============================================================
// Sub-component: fly map to new bounds when wilaya changes
// ============================================================
function MapController({
  pickupLat, pickupLng, deliveryLat, deliveryLng,
}: { pickupLat: number; pickupLng: number; deliveryLat: number; deliveryLng: number }) {
  const map = useMap();
  const prevRef = useRef({ pickupLat, pickupLng, deliveryLat, deliveryLng });

  useEffect(() => {
    const prev = prevRef.current;
    if (
      prev.pickupLat === pickupLat && prev.pickupLng === pickupLng &&
      prev.deliveryLat === deliveryLat && prev.deliveryLng === deliveryLng
    ) return;
    prevRef.current = { pickupLat, pickupLng, deliveryLat, deliveryLng };

    // Fit map to show both markers with padding
    const bounds = L.latLngBounds(
      [pickupLat, pickupLng],
      [deliveryLat, deliveryLng],
    );
    map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 10, duration: 0.8 });
  }, [map, pickupLat, pickupLng, deliveryLat, deliveryLng]);

  return null;
}

// ============================================================
// Click handler for edit mode
// ============================================================
function ClickHandler({
  onPickup, onDelivery,
}: { onPickup?: (lat: number, lng: number) => void; onDelivery?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) { onPickup?.(e.latlng.lat, e.latlng.lng); },
    contextmenu(e) { e.originalEvent.preventDefault(); onDelivery?.(e.latlng.lat, e.latlng.lng); },
  });
  return null;
}

// ============================================================
// Props
// ============================================================
type Props = {
  pickupLat: number;
  pickupLng: number;
  deliveryLat: number;
  deliveryLng: number;
  pickupWilayaId?: number;   // When set, auto-positions pickup marker to wilaya capital
  deliveryWilayaId?: number; // When set, auto-positions delivery marker to wilaya capital
  pickupWilayaName?: string;
  deliveryWilayaName?: string;
  onPickupChange?: (lat: number, lng: number) => void;
  onDeliveryChange?: (lat: number, lng: number) => void;
  mode?: 'view' | 'edit';
};

// ============================================================
// Main map component
// ============================================================
export default function ShipmentMap({
  pickupLat, pickupLng, deliveryLat, deliveryLng,
  pickupWilayaId, deliveryWilayaId,
  pickupWilayaName, deliveryWilayaName,
  onPickupChange, onDeliveryChange,
  mode = 'view',
}: Props) {
  // Resolve coordinates: prefer wilaya center over manual pins when a wilaya is selected
  const pLat = pickupWilayaId  ? (WILAYA_COORDS[pickupWilayaId]?.lat  ?? pickupLat)  : pickupLat;
  const pLng = pickupWilayaId  ? (WILAYA_COORDS[pickupWilayaId]?.lng  ?? pickupLng)  : pickupLng;
  const dLat = deliveryWilayaId ? (WILAYA_COORDS[deliveryWilayaId]?.lat ?? deliveryLat) : deliveryLat;
  const dLng = deliveryWilayaId ? (WILAYA_COORDS[deliveryWilayaId]?.lng ?? deliveryLng) : deliveryLng;

  const center: [number, number] = [(pLat + dLat) / 2, (pLng + dLng) / 2];
  const route: [number, number][] = [[pLat, pLng], [dLat, dLng]];

  const pickupLabel  = pickupWilayaName  ?? 'Pickup Location';
  const deliveryLabel = deliveryWilayaName ?? 'Delivery Location';

  return (
    <MapContainer
      center={center}
      zoom={6}
      style={{ height: '100%', width: '100%', background: '#1E3A5F' }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      {/* Auto-fly when wilaya changes */}
      <MapController
        pickupLat={pLat} pickupLng={pLng}
        deliveryLat={dLat} deliveryLng={dLng}
      />

      {mode === 'edit' && (
        <ClickHandler onPickup={onPickupChange} onDelivery={onDeliveryChange} />
      )}

      {/* Pickup marker */}
      <Marker position={[pLat, pLng]} icon={pickupIcon}>
        <Popup>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, color: '#F97316', minWidth: '120px' }}>
            📦 {pickupLabel}
            {pickupWilayaId && (
              <div style={{ color: '#888', fontWeight: 400, fontSize: '0.8rem', marginTop: '4px' }}>
                Wilaya {String(pickupWilayaId).padStart(2, '0')}
              </div>
            )}
          </div>
        </Popup>
      </Marker>

      {/* Delivery marker */}
      <Marker position={[dLat, dLng]} icon={deliveryIcon}>
        <Popup>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, color: '#2563EB', minWidth: '120px' }}>
            🏁 {deliveryLabel}
            {deliveryWilayaId && (
              <div style={{ color: '#888', fontWeight: 400, fontSize: '0.8rem', marginTop: '4px' }}>
                Wilaya {String(deliveryWilayaId).padStart(2, '0')}
              </div>
            )}
          </div>
        </Popup>
      </Marker>

      {/* Route line */}
      <Polyline
        positions={route}
        pathOptions={{ color: '#F97316', weight: 3, dashArray: '8 5', opacity: 0.8 }}
      />
    </MapContainer>
  );
}
