import React from 'react';
import { MapPin, ArrowRight, Check } from 'lucide-react';
import { BARCELONA_COORDINATES } from '../data/routes';
import sagradaImg from '../assets/images/bcn_highlight_sagrada_1797984472145.jpg';
import parkGuellImg from '../assets/images/bcn_highlight_parkguell_1797984471823.jpg';
import batlloImg from '../assets/images/bcn_highlight_batllo_1797984471425.jpg';
import barcelonetaImg from '../assets/images/bcn_highlight_barceloneta_1797984472493.jpg';

interface HighlightItem {
  id: string;
  coordKey: string;
  title: string;
  district: string;
  description: string;
  image: string;
  driveNote: string;
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    id: 'sagrada',
    coordKey: 'sagrada_familia',
    title: 'Sagrada Família',
    district: 'Eixample',
    description: 'Antoni Gaudí’s iconic basilica with soaring spires and sunlit stained glass.',
    image: sagradaImg,
    driveNote: '25 mins from BCN Airport'
  },
  {
    id: 'park-guell',
    coordKey: 'park_guell',
    title: 'Park Güell',
    district: 'Gràcia Heights',
    description: 'Colorful mosaic terrace and panoramic views over Barcelona and the sea.',
    image: parkGuellImg,
    driveNote: '30 mins from BCN Airport'
  },
  {
    id: 'casa-batllo',
    coordKey: 'mandarin_oriental',
    title: 'Casa Batlló & Passeig de Gràcia',
    district: 'Passeig de Gràcia',
    description: 'Gaudí’s modernist masterpiece along Barcelona’s premier luxury avenue.',
    image: batlloImg,
    driveNote: '22 mins from BCN Airport'
  },
  {
    id: 'barceloneta',
    coordKey: 'barceloneta_beach',
    title: 'Barceloneta Beach & W Hotel',
    district: 'Seafront',
    description: 'Palm-lined Mediterranean promenade, dining terraces, and yacht marina.',
    image: barcelonetaImg,
    driveNote: '20 mins from BCN Airport'
  }
];

interface BarcelonaHighlightsProps {
  currentDropoff: string;
  onSelectHighlight: (name: string, coords: { lat: number; lng: number }) => void;
}

export const BarcelonaHighlights: React.FC<BarcelonaHighlightsProps> = ({
  currentDropoff,
  onSelectHighlight
}) => {
  return (
    <section className="space-y-4 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-gold-400 text-[11px] uppercase tracking-widest font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            <span>Barcelona Highlights</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white font-serif mt-0.5">
            Iconic Landmarks &amp; City Transfers
          </h3>
        </div>
        <p className="text-xs text-slate-400 font-mono">
          Economy €45 · Business €62 · Group €75
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {HIGHLIGHTS.map((item) => {
          const coord = BARCELONA_COORDINATES[item.coordKey];
          if (!coord) return null;
          const isSelected = currentDropoff === coord.name;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectHighlight(coord.name, { lat: coord.lat, lng: coord.lng })}
              className={`group text-left rounded-2xl border overflow-hidden transition-all duration-200 flex flex-col cursor-pointer ${
                isSelected
                  ? 'bg-luxury-900 border-gold-500 ring-1 ring-gold-500/80 shadow-lg shadow-gold-500/10'
                  : 'bg-luxury-950/70 border-luxury-800 hover:border-gold-500/50'
              }`}
            >
              <div className="relative h-36 w-full overflow-hidden bg-luxury-900">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-950/90 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 text-[10px] font-mono uppercase tracking-wider text-gold-300 font-semibold">
                  {item.district}
                </span>
                {isSelected && (
                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gold-500 text-luxury-950 flex items-center justify-center shadow">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                )}
              </div>

              <div className="p-3.5 flex flex-col flex-1 justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-luxury-800/80 text-[11px]">
                  <span className="text-slate-400 font-mono">{item.driveNote}</span>
                  <span className="text-gold-400 font-semibold flex items-center gap-0.5 shrink-0">
                    {isSelected ? 'Selected' : 'Set Drop-Off'}
                    {!isSelected && <ArrowRight className="w-3 h-3" />}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
