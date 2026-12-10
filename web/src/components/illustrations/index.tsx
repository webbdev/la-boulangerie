// Illustrations ported from the HTML prototype. Each fills its box; swap any of them for a Sanity image in the CMS.
// Shared gradients, patterns and symbols live in SvgDefs, rendered once in the root layout.

type P = { className?: string };

export function SvgDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
  <defs>
    <radialGradient id="gLoaf" cx=".42" cy=".35" r=".8"><stop offset="0" stopColor="#e7b36a"/><stop offset=".55" stopColor="#b9732f"/><stop offset="1" stopColor="#6f3d1c"/></radialGradient>
    <radialGradient id="gCrumb" cx=".5" cy=".5" r=".6"><stop offset="0" stopColor="#f6e3bf"/><stop offset="1" stopColor="#d9a868"/></radialGradient>
    <linearGradient id="gWood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d2a26b"/><stop offset="1" stopColor="#a8733f"/></linearGradient>
    <linearGradient id="gLight" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff6e6" stopOpacity=".55"/><stop offset=".6" stopColor="#fff6e6" stopOpacity="0"/></linearGradient>
    <radialGradient id="gCro" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#f2c272"/><stop offset="1" stopColor="#a55f28"/></radialGradient>
    <pattern id="tiles" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#f3efe8"/><path d="M0 31.5h64M.5 0v16M32.5 16v16" stroke="#d8d0c4" strokeWidth="1.5"/><path d="M0 15.5h64" stroke="#d8d0c4" strokeWidth="1.5"/></pattern>
    <filter id="dough" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .018" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .93  0 0 0 0 .88  0 0 0 0 .78  0 0 0 -1.6 1.25"/></filter>
    <filter id="flour"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <symbol id="loaf" viewBox="0 0 400 300"><ellipse cx="200" cy="262" rx="190" ry="26" fill="#3b2418" opacity=".25"/><path d="M14 230C6 100 96 30 200 30s194 70 186 200c-2 22-24 34-60 34H74c-36 0-58-12-60-34z" fill="url(#gLoaf)"/><path d="M90 140c50-60 170-60 220 0M70 200c60-50 200-50 260 0" fill="none" stroke="#f6dca8" strokeWidth="12" strokeLinecap="round"/><path d="M14 230C6 100 96 30 200 30s194 70 186 200" fill="#fff" filter="url(#flour)" opacity=".7"/></symbol>
    <symbol id="cro" viewBox="0 0 130 60"><path d="M2 34c8-12 22-14 28-7 6-16 20-23 35-23s29 7 35 23c6-7 20-5 28 7-6 16-24 18-32 13-9 7-20 7-31 7s-22 0-31-7c-8 5-26 3-32-13z" fill="url(#gCro)"/><path d="M30 27c4 9 4 18 2 25M65 6c2 14 2 32 0 46M100 27c-4 9-4 18-2 25" stroke="#7a4520" strokeWidth="3" fill="none" opacity=".5" strokeLinecap="round"/></symbol>
    <symbol id="tart" viewBox="0 0 120 60"><path d="M6 22h108l-10 34H16z" fill="#e2b06d"/><path d="M6 22h108l-10 34H16z" fill="none" stroke="#b9803e" strokeWidth="2" strokeDasharray="4 5"/><ellipse cx="60" cy="22" rx="54" ry="10" fill="#f6ead2"/><g fill="#b3243a"><circle cx="40" cy="18" r="7"/><circle cx="56" cy="22" r="6"/><circle cx="74" cy="17" r="7"/></g><g fill="#3d3b72"><circle cx="66" cy="24" r="4"/><circle cx="84" cy="23" r="4"/><circle cx="48" cy="25" r="4"/></g></symbol>
    <symbol id="stand" viewBox="0 0 220 120"><ellipse cx="110" cy="20" rx="106" ry="14" fill="#f4f1ec"/><path d="M4 20h212v6c0 8-48 14-106 14S4 34 4 26z" fill="#ddd6cc"/><path d="M98 40h24l8 70H90z" fill="#ece7e0"/><ellipse cx="110" cy="112" rx="40" ry="8" fill="#ddd6cc"/></symbol>
  </defs>
</svg>
  );
}

export function CounterScene({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a bakery counter with shelves, tarts, croissants and baguettes" className={className}>
    <rect width="1600" height="700" fill="url(#tiles)"/>
    <g fill="#8a5a3a"><rect x="0" y="0" width="230" height="700"/><rect x="1370" y="0" width="230" height="700"/></g>
    <g fill="#cfe0e6"><rect x="24" y="40" width="182" height="400"/><rect x="1394" y="40" width="182" height="400"/></g>
    <g fill="#9fb98d" opacity=".7"><circle cx="70" cy="120" r="60"/><circle cx="1520" cy="150" r="70"/></g>
    <g fill="url(#gWood)"><rect x="300" y="120" width="1000" height="18"/><rect x="300" y="290" width="1000" height="18"/></g>
    <g fill="#b78a55"><path d="M380 138h12l-30 50h-6zM800 138h12v50h-12zM1220 138h12l24 50h-6zM380 308h12l-30 50h-6zM800 308h12v50h-12zM1220 308h12l24 50h-6z"/></g>
    <g fill="#fbfaf7" stroke="#e4ddd2" strokeWidth="2"><path d="M340 120a30 30 0 0 1 60 0z"/><rect x="420" y="70" width="40" height="50" rx="8"/><path d="M490 120a34 34 0 0 1 68 0z"/><rect x="600" y="84" width="90" height="36" rx="6"/><path d="M720 120a26 26 0 0 1 52 0z"/><rect x="860" y="78" width="36" height="42" rx="6"/><path d="M930 120a34 34 0 0 1 68 0z"/><rect x="1040" y="90" width="100" height="30" rx="6"/><path d="M1180 120a30 30 0 0 1 60 0z"/><rect x="380" y="240" width="120" height="50" rx="10"/><path d="M560 290a40 40 0 0 1 80 0z"/><rect x="700" y="250" width="44" height="40" rx="8"/><path d="M790 290a30 30 0 0 1 60 0z"/><rect x="900" y="236" width="110" height="54" rx="8"/><path d="M1060 290a36 36 0 0 1 72 0z"/><rect x="1180" y="246" width="40" height="44" rx="8"/></g>
    <g fill="#c78b4e"><rect x="610" y="236" width="30" height="54" rx="12"/><rect x="1240" y="70" width="28" height="50" rx="12"/><rect x="470" y="226" width="24" height="64" rx="10" fill="#a8693a"/></g>
    <rect x="0" y="470" width="1600" height="230" fill="#efe9e1"/>
    <rect x="0" y="470" width="1600" height="14" fill="#fff"/>
    <use href="#stand" x="80" y="430" width="340" height="190"/><use href="#tart" x="110" y="390" width="120" height="60"/><use href="#tart" x="230" y="394" width="120" height="60"/><use href="#tart" x="170" y="410" width="120" height="60"/>
    <g transform="translate(470 380)"><g transform="rotate(-24)"><rect x="0" y="0" width="34" height="200" rx="17" fill="url(#gCro)"/><path d="M10 30l14 14M10 80l14 14M10 130l14 14" stroke="#f6dca8" strokeWidth="5" strokeLinecap="round"/></g><g transform="translate(60 -10) rotate(-12)"><rect x="0" y="0" width="34" height="210" rx="17" fill="url(#gCro)"/><path d="M10 30l14 14M10 80l14 14M10 130l14 14" stroke="#f6dca8" strokeWidth="5" strokeLinecap="round"/></g><g transform="translate(130 -6) rotate(8)"><rect x="0" y="0" width="34" height="200" rx="17" fill="url(#gCro)"/><path d="M10 30l14 14M10 80l14 14M10 130l14 14" stroke="#f6dca8" strokeWidth="5" strokeLinecap="round"/></g></g>
    <use href="#stand" x="720" y="470" width="320" height="180"/><use href="#cro" x="740" y="436" width="130" height="60"/><use href="#cro" x="850" y="440" width="130" height="60"/><use href="#cro" x="800" y="414" width="130" height="60"/>
    <use href="#stand" x="1100" y="440" width="340" height="190"/><use href="#tart" x="1130" y="400" width="120" height="60"/><use href="#tart" x="1250" y="404" width="120" height="60"/><use href="#tart" x="1190" y="420" width="120" height="60"/>
    <use href="#loaf" x="560" y="560" width="220" height="165"/><use href="#loaf" x="1440" y="560" width="200" height="150"/><use href="#cro" x="20" y="620" width="160" height="74"/>
    <rect width="1600" height="700" fill="url(#gLight)"/>
  </svg>
  );
}

export function CakeTop({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 500 550" role="img" aria-label="A white iced cake topped with cookies and swirls of cream" className={className}><rect width="500" height="550" fill="#ece7e2"/><ellipse cx="250" cy="330" rx="230" ry="200" fill="#d7d0c8"/><circle cx="250" cy="290" r="200" fill="#f7f5f2"/><circle cx="250" cy="290" r="200" fill="none" stroke="#e6e1da" strokeWidth="10"/><g><g fill="#fff" stroke="#e7e1d9" strokeWidth="3"><circle cx="250" cy="130" r="26"/><circle cx="363" cy="177" r="26"/><circle cx="410" cy="290" r="26"/><circle cx="363" cy="403" r="26"/><circle cx="250" cy="450" r="26"/><circle cx="137" cy="403" r="26"/><circle cx="90" cy="290" r="26"/><circle cx="137" cy="177" r="26"/></g><g fill="#d2a874"><ellipse cx="306" cy="146" rx="32" ry="20" transform="rotate(25 306 146)"/><ellipse cx="398" cy="232" rx="32" ry="20" transform="rotate(70 398 232)"/><ellipse cx="398" cy="348" rx="32" ry="20" transform="rotate(115 398 348)"/><ellipse cx="306" cy="434" rx="32" ry="20" transform="rotate(160 306 434)"/><ellipse cx="194" cy="434" rx="32" ry="20" transform="rotate(25 194 434)"/><ellipse cx="102" cy="348" rx="32" ry="20" transform="rotate(70 102 348)"/><ellipse cx="102" cy="232" rx="32" ry="20" transform="rotate(115 102 232)"/><ellipse cx="194" cy="146" rx="32" ry="20" transform="rotate(160 194 146)"/></g><g fill="#4a2a1a"><circle cx="310" cy="142" r="6"/><circle cx="400" cy="236" r="6"/><circle cx="396" cy="352" r="6"/><circle cx="300" cy="438" r="6"/><circle cx="190" cy="430" r="6"/><circle cx="104" cy="344" r="6"/><circle cx="106" cy="228" r="6"/><circle cx="198" cy="150" r="6"/></g></g></svg>
  );
}

export function TartStand({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 500 550" role="img" aria-label="Berry tarts on a marble stand" className={className}><rect width="500" height="550" fill="#f1ece5"/><use href="#stand" x="20" y="300" width="460" height="250"/><use href="#tart" x="40" y="230" width="200" height="100"/><use href="#tart" x="260" y="230" width="200" height="100"/><use href="#tart" x="150" y="260" width="200" height="100"/><use href="#tart" x="150" y="140" width="200" height="100"/><rect width="500" height="550" fill="url(#gLight)"/></svg>
  );
}

export function CroissantTray({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 500 550" role="img" aria-label="Croissants on a baking tray" className={className}><rect width="500" height="550" fill="#3f3a36"/><rect x="40" y="60" width="420" height="430" rx="12" fill="#5a534d"/><g><use href="#cro" x="70" y="100" width="170" height="80"/><use href="#cro" x="260" y="110" width="170" height="80"/><use href="#cro" x="80" y="230" width="170" height="80"/><use href="#cro" x="270" y="240" width="170" height="80"/><use href="#cro" x="70" y="360" width="170" height="80"/><use href="#cro" x="260" y="370" width="170" height="80"/></g><rect width="500" height="550" fill="url(#gLight)"/></svg>
  );
}

export function DoughTexture({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}><rect width="800" height="800" fill="#e7dcc8"/><rect width="800" height="800" filter="url(#dough)"/></svg>
  );
}

export function BreadShelves({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Wooden shelves stacked with loaves of bread" className={className}><rect width="400" height="500" fill="#dcd5cb"/><g fill="url(#gWood)"><rect y="0" width="400" height="14"/><rect y="120" width="400" height="14"/><rect y="245" width="400" height="14"/><rect y="370" width="400" height="14"/><rect x="190" width="20" height="500"/></g><g><use href="#loaf" x="10" y="50" width="100" height="75"/><use href="#loaf" x="90" y="46" width="100" height="78"/><use href="#loaf" x="216" y="54" width="90" height="70"/><use href="#loaf" x="300" y="50" width="96" height="74"/><use href="#cro" x="14" y="200" width="88" height="42"/><use href="#cro" x="96" y="204" width="88" height="42"/><use href="#loaf" x="220" y="176" width="86" height="70"/><use href="#loaf" x="304" y="172" width="90" height="74"/><use href="#loaf" x="16" y="300" width="88" height="72"/><use href="#loaf" x="100" y="296" width="86" height="76"/><use href="#cro" x="214" y="328" width="90" height="44"/><use href="#cro" x="300" y="330" width="90" height="44"/><use href="#loaf" x="30" y="420" width="140" height="100"/><use href="#loaf" x="230" y="420" width="140" height="100"/></g><rect width="400" height="500" fill="url(#gLight)"/></svg>
  );
}

export function LoafOnLinen({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A floured sourdough loaf resting on a linen cloth" className={className}><rect width="900" height="600" fill="#cdb497"/><path d="M0 0h900v600H0z" fill="url(#gLight)"/><path d="M120 600c40-200 120-380 330-420s360 60 450 160v260z" fill="#efe7dc"/><path d="M180 600c60-120 140-260 300-290M520 560c80-80 200-150 380-140M300 460c100-40 240-60 360-20" stroke="#d9cdbd" strokeWidth="10" fill="none" strokeLinecap="round"/><use href="#loaf" x="360" y="140" width="460" height="345"/></svg>
  );
}

export function LoafTop({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 1600 900" role="img" aria-label="A scored round loaf from above, dusted with flour" className={className}><rect width="1600" height="900" fill="#d9c7b0"/><rect width="1600" height="900" fill="#fff" filter="url(#flour)" opacity=".5"/><circle cx="800" cy="450" r="330" fill="url(#gLoaf)"/><path d="M590 250l420 400M1010 250L590 650" stroke="url(#gCrumb)" strokeWidth="90" strokeLinecap="round"/><circle cx="800" cy="450" r="330" fill="#fff" filter="url(#flour)" opacity=".85"/></svg>
  );
}

export function Baguettes({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 1600 900" role="img" aria-label="Baguettes in a basket" className={className}><rect width="1600" height="900" fill="#e8dfd2"/><path d="M300 560h1000l-80 300H380z" fill="#a8733f"/><path d="M300 560h1000" stroke="#7a4f2a" strokeWidth="18"/><g><g transform="translate(470 120) rotate(-14)"><rect width="90" height="560" rx="45" fill="url(#gCro)"/><path d="M28 80l34 30M28 200l34 30M28 320l34 30M28 440l34 30" stroke="#f6dca8" strokeWidth="12" strokeLinecap="round"/></g><g transform="translate(690 80) rotate(-4)"><rect width="90" height="600" rx="45" fill="url(#gCro)"/><path d="M28 80l34 30M28 200l34 30M28 320l34 30M28 440l34 30" stroke="#f6dca8" strokeWidth="12" strokeLinecap="round"/></g><g transform="translate(900 110) rotate(10)"><rect width="90" height="570" rx="45" fill="url(#gCro)"/><path d="M28 80l34 30M28 200l34 30M28 320l34 30M28 440l34 30" stroke="#f6dca8" strokeWidth="12" strokeLinecap="round"/></g></g><rect width="1600" height="900" fill="url(#gLight)"/></svg>
  );
}

export function CoffeeCroissant({ className = "block size-full" }: P) {
  return (
    <svg viewBox="0 0 1600 900" role="img" aria-label="A flat white and a croissant on a café table" className={className}><rect width="1600" height="900" fill="#b98b62"/><path d="M0 300h1600M0 600h1600" stroke="#a3764f" strokeWidth="4"/><circle cx="620" cy="450" r="250" fill="#f7f3ee"/><circle cx="620" cy="450" r="170" fill="#ece5dc"/><circle cx="620" cy="450" r="140" fill="#6b3a1e"/><path d="M620 360c-50 30-50 90 0 140 50-50 50-110 0-140z" fill="#e9c9a3"/><path d="M620 380c-24 20-24 60 0 90M600 520h40" stroke="#6b3a1e" strokeWidth="6" fill="none"/><use href="#cro" x="900" y="330" width="460" height="212"/><rect width="1600" height="900" fill="url(#gLight)"/></svg>
  );
}
