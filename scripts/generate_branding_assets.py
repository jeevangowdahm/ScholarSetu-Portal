import os
import math
from PIL import Image, ImageDraw

os.makedirs("frontend/public/images/logo", exist_ok=True)
os.makedirs("frontend/public/images/categories", exist_ok=True)
os.makedirs("frontend/public/images/illustrations", exist_ok=True)

# ------------------------------------------------------------------------------
# 1. ICON ONLY SVG (512x512) - Mortarboard + Setu Bridge + AI Spark
# ------------------------------------------------------------------------------
ICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Arctic Aurora Linear Gradients -->
    <linearGradient id="auroraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#263B73" />
      <stop offset="50%" stop-color="#485C96" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
    <linearGradient id="bridgeGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#65CFC3" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
    <linearGradient id="sparkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="60%" stop-color="#65CFC3" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
    <filter id="auroraGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background Squircle with subtle gradient border -->
  <rect x="24" y="24" width="464" height="464" rx="112" fill="#F4F8FF" stroke="#8798F7" stroke-width="4" stroke-opacity="0.3" />
  
  <!-- Subtle Internal Aurora Backlight -->
  <circle cx="256" cy="230" r="140" fill="#8798F7" opacity="0.12" filter="url(#auroraGlow)" />

  <!-- SETU: The Parabolic Bridge Arch (Connecting Foundation Pillars) -->
  <g id="setuBridge">
    <!-- Left Foundation Pillar -->
    <rect x="110" y="310" width="34" height="74" rx="10" fill="url(#auroraGrad)" />
    <!-- Right Foundation Pillar -->
    <rect x="368" y="310" width="34" height="74" rx="10" fill="url(#auroraGrad)" />
    <!-- Arch Truss Ribs -->
    <line x1="170" y1="340" x2="170" y2="384" stroke="url(#bridgeGrad)" stroke-width="6" stroke-linecap="round" opacity="0.7" />
    <line x1="216" y1="324" x2="216" y2="384" stroke="url(#bridgeGrad)" stroke-width="6" stroke-linecap="round" opacity="0.7" />
    <line x1="256" y1="316" x2="256" y2="384" stroke="url(#bridgeGrad)" stroke-width="6" stroke-linecap="round" opacity="0.7" />
    <line x1="296" y1="324" x2="296" y2="384" stroke="url(#bridgeGrad)" stroke-width="6" stroke-linecap="round" opacity="0.7" />
    <line x1="342" y1="340" x2="342" y2="384" stroke="url(#bridgeGrad)" stroke-width="6" stroke-linecap="round" opacity="0.7" />
    <!-- Primary Parabolic Setu Arch Span -->
    <path d="M 110 384 C 150 290, 362 290, 402 384" fill="none" stroke="url(#bridgeGrad)" stroke-width="22" stroke-linecap="round" />
    <!-- Upper Deck Line -->
    <path d="M 96 384 L 416 384" stroke="url(#auroraGrad)" stroke-width="14" stroke-linecap="round" />
  </g>

  <!-- ACADEMIC MORTARBOARD: Clean Diamond & Cap Geometry -->
  <g id="mortarboard">
    <!-- Skull Cap Base -->
    <path d="M 180 236 C 180 270, 332 270, 332 236 Z" fill="url(#auroraGrad)" />
    <!-- Mortarboard Diamond Plane -->
    <polygon points="256,128 392,188 256,248 120,188" fill="url(#auroraGrad)" filter="url(#auroraGlow)" />
    <!-- Top Cap Bevel Highlight -->
    <polygon points="256,134 380,188 256,242 132,188" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-opacity="0.4" />
    <!-- Tassel Cord & Ornament -->
    <path d="M 256 188 C 290 200, 370 210, 368 268" fill="none" stroke="#65CFC3" stroke-width="7" stroke-linecap="round" />
    <circle cx="368" cy="272" r="10" fill="#65CFC3" />
  </g>

  <!-- AI INTELLIGENCE SPARKLE: 4-Pointed Star of Intelligence -->
  <g id="aiSpark" transform="translate(256, 116)">
    <!-- Main Radiant 4-Point Star -->
    <path d="M 0 -44 Q 0 0 -44 0 Q 0 0 0 44 Q 0 0 44 0 Q 0 0 0 -44 Z" fill="url(#sparkGrad)" />
    <!-- Center Core Glow -->
    <circle cx="0" cy="0" r="10" fill="#FFFFFF" />
  </g>
</svg>"""

with open("frontend/public/images/logo/scholarsetu-icon.svg", "w", encoding="utf-8") as f:
    f.write(ICON_SVG)
with open("frontend/public/favicon.svg", "w", encoding="utf-8") as f:
    f.write(ICON_SVG)

# ------------------------------------------------------------------------------
# 2. FULL LOGO WITH WORDMARK (LIGHT MODE)
# ------------------------------------------------------------------------------
LOGO_LIGHT_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 140" width="680" height="140">
  <defs>
    <linearGradient id="logoAurora" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#263B73" />
      <stop offset="50%" stop-color="#485C96" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
    <linearGradient id="logoBridge" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#65CFC3" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
    <linearGradient id="logoSpark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#65CFC3" />
    </linearGradient>
  </defs>

  <!-- Emblem Left (120x120 container) -->
  <g transform="translate(16, 10)">
    <rect x="0" y="0" width="120" height="120" rx="30" fill="#F4F8FF" stroke="#8798F7" stroke-width="2" stroke-opacity="0.3" />
    <!-- Setu Bridge -->
    <path d="M 24 94 C 36 70, 84 70, 96 94" fill="none" stroke="url(#logoBridge)" stroke-width="7" stroke-linecap="round" />
    <line x1="20" y1="94" x2="100" y2="94" stroke="url(#logoAurora)" stroke-width="5" stroke-linecap="round" />
    <!-- Mortarboard Cap -->
    <polygon points="60,34 94,50 60,66 26,50" fill="url(#logoAurora)" />
    <!-- Tassel -->
    <path d="M 60 50 C 70 54, 88 56, 88 70" fill="none" stroke="#65CFC3" stroke-width="3" stroke-linecap="round" />
    <!-- AI Spark -->
    <path d="M 60 22 Q 60 30 52 30 Q 60 30 60 38 Q 60 30 68 30 Q 60 30 60 22 Z" fill="url(#logoSpark)" />
  </g>

  <!-- Brand Typography -->
  <g transform="translate(154, 76)">
    <!-- ScholarSetu Title -->
    <text font-family="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="#172746" letter-spacing="-1">
      Scholar<tspan fill="#263B73">Setu</tspan>
    </text>
    <!-- AI Badge -->
    <rect x="268" y="-36" width="46" height="26" rx="8" fill="url(#logoBridge)" />
    <text x="291" y="-18" font-family="'Space Grotesk', system-ui, sans-serif" font-size="14" font-weight="800" fill="#FFFFFF" text-anchor="middle">AI</text>
    <!-- Subtitle / Tagline -->
    <text y="28" font-family="'Space Grotesk', system-ui, sans-serif" font-size="12" font-weight="700" fill="#65CFC3" letter-spacing="3.2" text-transform="uppercase">
      ARCTIC AURORA INTELLIGENCE
    </text>
  </g>
</svg>"""

with open("frontend/public/images/logo/scholarsetu-logo.svg", "w", encoding="utf-8") as f:
    f.write(LOGO_LIGHT_SVG)

# ------------------------------------------------------------------------------
# 3. FULL LOGO WITH WORDMARK (DARK MODE)
# ------------------------------------------------------------------------------
LOGO_DARK_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 140" width="680" height="140">
  <defs>
    <linearGradient id="logoDarkAurora" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8798F7" />
      <stop offset="100%" stop-color="#65CFC3" />
    </linearGradient>
  </defs>

  <!-- Emblem Left (120x120 container) -->
  <g transform="translate(16, 10)">
    <rect x="0" y="0" width="120" height="120" rx="30" fill="#172746" stroke="#8798F7" stroke-width="2" stroke-opacity="0.4" />
    <!-- Setu Bridge -->
    <path d="M 24 94 C 36 70, 84 70, 96 94" fill="none" stroke="#65CFC3" stroke-width="7" stroke-linecap="round" />
    <line x1="20" y1="94" x2="100" y2="94" stroke="#8798F7" stroke-width="5" stroke-linecap="round" />
    <!-- Mortarboard Cap -->
    <polygon points="60,34 94,50 60,66 26,50" fill="url(#logoDarkAurora)" />
    <!-- Tassel -->
    <path d="M 60 50 C 70 54, 88 56, 88 70" fill="none" stroke="#65CFC3" stroke-width="3" stroke-linecap="round" />
    <!-- AI Spark -->
    <path d="M 60 22 Q 60 30 52 30 Q 60 30 60 38 Q 60 30 68 30 Q 60 30 60 22 Z" fill="#FFFFFF" />
  </g>

  <!-- Brand Typography -->
  <g transform="translate(154, 76)">
    <!-- ScholarSetu Title -->
    <text font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="44" font-weight="800" fill="#FFFFFF" letter-spacing="-1">
      Scholar<tspan fill="#8798F7">Setu</tspan>
    </text>
    <!-- AI Badge -->
    <rect x="268" y="-36" width="46" height="26" rx="8" fill="#65CFC3" />
    <text x="291" y="-18" font-family="'Space Grotesk', system-ui, sans-serif" font-size="14" font-weight="800" fill="#172746" text-anchor="middle">AI</text>
    <!-- Subtitle / Tagline -->
    <text y="28" font-family="'Space Grotesk', system-ui, sans-serif" font-size="12" font-weight="700" fill="#8798F7" letter-spacing="3.2">
      ARCTIC AURORA INTELLIGENCE
    </text>
  </g>
</svg>"""

with open("frontend/public/images/logo/scholarsetu-logo-dark.svg", "w", encoding="utf-8") as f:
    f.write(LOGO_DARK_SVG)

# ------------------------------------------------------------------------------
# 4. SUBTLE ANIMATED SVG LOGO (CSS KEYFRAMES PULSE & AURORA GLOW)
# ------------------------------------------------------------------------------
ANIMATED_LOGO_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <style>
    @keyframes auroraPulse {
      0% { transform: scale(1); opacity: 0.8; filter: drop-shadow(0 0 8px rgba(101,207,195,0.4)); }
      50% { transform: scale(1.08); opacity: 1; filter: drop-shadow(0 0 24px rgba(135,152,247,0.8)); }
      100% { transform: scale(1); opacity: 0.8; filter: drop-shadow(0 0 8px rgba(101,207,195,0.4)); }
    }
    @keyframes sparkSpin {
      0% { transform: translate(256px, 116px) rotate(0deg); }
      50% { transform: translate(256px, 116px) rotate(45deg) scale(1.15); }
      100% { transform: translate(256px, 116px) rotate(90deg); }
    }
    .pulsingBridge {
      animation: auroraPulse 4s ease-in-out infinite;
      transform-origin: 256px 350px;
    }
    .spinningSpark {
      animation: sparkSpin 6s ease-in-out infinite alternate;
      transform-origin: 0px 0px;
    }
  </style>
  <defs>
    <linearGradient id="animAurora" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#263B73" />
      <stop offset="50%" stop-color="#485C96" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
    <linearGradient id="animBridge" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#65CFC3" />
      <stop offset="100%" stop-color="#8798F7" />
    </linearGradient>
  </defs>

  <rect x="24" y="24" width="464" height="464" rx="112" fill="#F4F8FF" stroke="#8798F7" stroke-width="4" stroke-opacity="0.3" />

  <!-- Animated Bridge -->
  <g class="pulsingBridge">
    <rect x="110" y="310" width="34" height="74" rx="10" fill="url(#animAurora)" />
    <rect x="368" y="310" width="34" height="74" rx="10" fill="url(#animAurora)" />
    <path d="M 110 384 C 150 290, 362 290, 402 384" fill="none" stroke="url(#animBridge)" stroke-width="22" stroke-linecap="round" />
    <path d="M 96 384 L 416 384" stroke="url(#animAurora)" stroke-width="14" stroke-linecap="round" />
  </g>

  <!-- Mortarboard Cap -->
  <g>
    <path d="M 180 236 C 180 270, 332 270, 332 236 Z" fill="url(#animAurora)" />
    <polygon points="256,128 392,188 256,248 120,188" fill="url(#animAurora)" />
    <path d="M 256 188 C 290 200, 370 210, 368 268" fill="none" stroke="#65CFC3" stroke-width="7" stroke-linecap="round" />
    <circle cx="368" cy="272" r="10" fill="#65CFC3" />
  </g>

  <!-- Animated AI Spark -->
  <g class="spinningSpark">
    <path d="M 0 -40 Q 0 0 -40 0 Q 0 0 0 40 Q 0 0 40 0 Q 0 0 0 -40 Z" fill="#65CFC3" />
    <circle cx="0" cy="0" r="10" fill="#FFFFFF" />
  </g>
</svg>"""

with open("frontend/public/images/logo/scholarsetu-animated.svg", "w", encoding="utf-8") as f:
    f.write(ANIMATED_LOGO_SVG)

# ------------------------------------------------------------------------------
# 5. RASTER TRANSPARENT PNG GENERATION (PIL)
# ------------------------------------------------------------------------------
img = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

# Squircle background
draw.rounded_rectangle([24, 24, 488, 488], radius=112, fill=(244, 248, 255, 255), outline=(135, 152, 247, 120), width=4)
# Left and Right Bridge Pillars
draw.rounded_rectangle([110, 310, 144, 384], radius=10, fill=(38, 59, 115, 255))
draw.rounded_rectangle([368, 310, 402, 384], radius=10, fill=(38, 59, 115, 255))
# Deck Line
draw.line([96, 384, 416, 384], fill=(38, 59, 115, 255), width=14)
# Arch
draw.arc([110, 270, 402, 450], start=180, end=360, fill=(101, 207, 195, 255), width=20)
# Mortarboard Diamond
draw.polygon([(256, 128), (392, 188), (256, 248), (120, 188)], fill=(38, 59, 115, 255))
# Tassel
draw.line([(256, 188), (320, 210), (368, 268)], fill=(101, 207, 195, 255), width=7)
draw.ellipse([358, 262, 378, 282], fill=(101, 207, 195, 255))
# Center Star Spark
draw.polygon([(256, 76), (266, 116), (306, 116), (274, 134), (284, 174), (256, 148), (228, 174), (238, 134), (206, 116), (246, 116)], fill=(101, 207, 195, 255))
draw.ellipse([248, 108, 264, 124], fill=(255, 255, 255, 255))

img.save("frontend/public/images/logo/scholarsetu-icon.png", "PNG")
# Favicon ICO
img.resize((64, 64), Image.Resampling.LANCZOS).save("frontend/public/favicon.ico", format="ICO")
img.resize((192, 192), Image.Resampling.LANCZOS).save("frontend/public/images/logo/scholarsetu-192.png", "PNG")

print("Official ScholarSetu branding assets generated successfully.")
