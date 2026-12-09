import StringPlanet from './StringPlanet';

/* theme colours for the shader; keep in step with the .vc tokens in styles/vchro.css */
const COLORS = {
  strings: '#FF8A7C',
  corona: '#2BB5A8',
  sun: '#FFE0DA',
  glow: 'rgba(43, 181, 168, 0.32)',
  planet: '#07182E',
  sparks: '#E8FBF8',
  surgeA: '#5FE0D2',
  surgeB: '#FF6B5B',
};
const PLANET = { strings: 64, rays: 360, sunAngle: -118 };
const LOOK = { strings: 100, backStrings: 35, corona: 0, glare: 0, atmosphere: 60, sparks: 30, dust: 35 };
const ADVANCED = { ambient: 42 };
const STYLE = { position: 'absolute', inset: 0, aspectRatio: 'auto' } as const;

/** The woven planet rising behind the hero. Tap it to send light round the strings. */
export default function PlanetBackdrop() {
  return (
    <div className="vc-planet" aria-hidden="true">
      <StringPlanet colors={COLORS} background="rgba(0,0,0,0)" planet={PLANET} look={LOOK} advanced={ADVANCED} lineWidth={1} style={STYLE} />
    </div>
  );
}
