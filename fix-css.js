import fs from 'fs';

const config = {
  // Institutional Command (Dark)
  "inverse-primary": "#5a5e69",
  "primary-fixed-dim": "#c3c6d3",
  "tertiary-fixed-dim": "#ffb690",
  "secondary-fixed-dim": "#adc6ff",
  "on-secondary": "#002e6a",
  "primary": "#c3c6d3",
  "on-primary-fixed-variant": "#434751",
  "surface-variant": "#26364a",
  "on-surface-variant": "#c6c6cc",
  "secondary-container": "#0566d9",
  "inverse-surface": "#d3e4fe",
  "background": "#031427",
  "on-tertiary-container": "#d15c00",
  "surface-container-high": "#1b2b3f",
  "on-secondary-fixed-variant": "#004395",
  "surface-container-low": "#0b1c30",
  "outline-variant": "#45464b",
  "primary-fixed": "#dfe2ef",
  "error-container": "#93000a",
  "surface-container-lowest": "#000f21",
  "tertiary": "#ffb690",
  "on-tertiary-fixed": "#341100",
  "on-primary-container": "#7b7e8a",
  "surface-dim": "#031427",
  "on-surface": "#d3e4fe",
  "error": "#ffb4ab",
  "outline": "#909096",
  "on-error": "#690005",
  "on-background": "#d3e4fe",
  "surface-tint": "#c3c6d3",
  "on-tertiary": "#552100",
  "surface-container-highest": "#26364a",
  "secondary-fixed": "#d8e2ff",
  "on-tertiary-fixed-variant": "#783200",
  "secondary": "#adc6ff",
  "surface-bright": "#2a3a4f",
  "tertiary-fixed": "#ffdbca",
  "surface": "#031427",
  "tertiary-container": "#280c00",
  "surface-container": "#102034",
  "inverse-on-surface": "#213145",
  "primary-container": "#10141d",
  "on-primary": "#2c303a",

  // Guardian Professional (Light)
  "shield-tertiary-container": "#213b46",
  "shield-on-tertiary-container": "#8aa5b2",
  "shield-surface-container-high": "#e9e8e5",
  "shield-on-surface": "#1a1c1a",
  "shield-on-secondary-fixed-variant": "#004786",
  "shield-on-error": "#ffffff",
  "shield-on-tertiary-fixed": "#021f29",
  "shield-surface-dim": "#dbdad7",
  "shield-primary-fixed": "#eddcff",
  "shield-inverse-surface": "#2f312f",
  "shield-surface-container-low": "#f4f3f1",
  "shield-secondary": "#005faf",
  "shield-outline": "#7c7483",
  "shield-on-error-container": "#93000a",
  "shield-secondary-fixed": "#d4e3ff",
  "shield-primary-container": "#4a148c",
  "shield-secondary-fixed-dim": "#a5c8ff",
  "shield-on-background": "#1a1c1a",
  "shield-on-secondary": "#ffffff",
  "shield-on-tertiary": "#ffffff",
  "shield-error-container": "#ffdad6",
  "shield-surface-bright": "#faf9f6",
  "shield-surface": "#faf9f6",
  "shield-on-tertiary-fixed-variant": "#304a55",
  "shield-background": "#faf9f6",
  "shield-surface-variant": "#e3e2e0",
  "shield-inverse-primary": "#d7baff",
  "shield-tertiary-fixed": "#cbe7f5",
  "shield-surface-container-lowest": "#ffffff",
  "shield-secondary-container": "#54a0fe",
  "shield-on-primary-fixed-variant": "#5a2a9c",
  "shield-on-primary": "#ffffff",
  "shield-on-surface-variant": "#4a4452",
  "shield-tertiary": "#092530",
  "shield-on-secondary-fixed": "#001c3a",
  "shield-on-primary-fixed": "#280056",
  "shield-inverse-on-surface": "#f2f1ee",
  "shield-tertiary-fixed-dim": "#afcbd8",
  "shield-on-secondary-container": "#003567",
  "shield-primary-fixed-dim": "#d7baff",
  "shield-surface-container-highest": "#e3e2e0",
  "shield-outline-variant": "#cdc3d4",
  "shield-surface-container": "#efeeeb",
  "shield-primary": "#310065",
  "shield-on-primary-container": "#b889ff",
  "shield-surface-tint": "#7345b6",
  "shield-error": "#ba1a1a"
};

let css = `@import "tailwindcss";

@theme {
`;

for (const [key, value] of Object.entries(config)) {
  css += `  --color-${key}: ${value};\n`;
}

css += `
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-container-margin: 16px;
  --spacing-gutter: 12px;
  
  --font-headline-xl: "Inter";
  --font-headline-lg: "Inter";
  --font-headline-md: "Inter";
  --font-headline-sm: "Inter";
  --font-headline-sm-mobile: "Inter";
  --font-body-lg: "Inter";
  --font-body-md: "Inter";
  --font-label-caps: "Inter";
  --font-mono-data: "Inter";
  --font-display-lg: "Inter";
  
  --text-headline-xl: 32px;
  --text-headline-xl--line-height: 40px;
  --text-headline-xl--letter-spacing: -0.02em;
  --text-headline-xl--font-weight: 700;
  
  --text-headline-lg: 24px;
  --text-headline-lg--line-height: 32px;
  --text-headline-lg--letter-spacing: -0.01em;
  --text-headline-lg--font-weight: 600;

  --text-headline-md: 24px;
  --text-headline-md--line-height: 1.3;
  --text-headline-md--letter-spacing: -0.01em;
  --text-headline-md--font-weight: 600;

  --text-headline-sm: 20px;
  --text-headline-sm--line-height: 1.4;
  --text-headline-sm--font-weight: 600;

  --text-body-md: 14px;
  --text-body-md--line-height: 1.5;
  --text-body-md--font-weight: 400;

  --text-display-lg: 32px;
  --text-display-lg--line-height: 1.2;
  --text-display-lg--letter-spacing: -0.02em;
  --text-display-lg--font-weight: 700;

  --text-mono-data: 13px;
  --text-mono-data--line-height: 1.4;
  --text-mono-data--letter-spacing: 0.02em;
  --text-mono-data--font-weight: 500;

  --text-label-caps: 12px;
  --text-label-caps--line-height: 1.0;
  --text-label-caps--letter-spacing: 0.05em;
  --text-label-caps--font-weight: 700;
}

@layer base {
  body {
    background-color: var(--color-background);
    color: var(--color-on-background);
    -webkit-tap-highlight-color: transparent;
  }
}
`;

fs.writeFileSync('src/index.css', css);
console.log('Successfully updated src/index.css');
