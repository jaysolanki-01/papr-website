import "./beanbag-mascot.css";

/**
 * An original footer illustration: a boxy paper-headed character relaxing on a bean bag with a laptop.
 * Pure SVG + CSS (no images, no JavaScript, no layout shift). Decorative, so it is hidden from screen readers.
 */
export function BeanBagMascot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 250" className={className} role="presentation" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bb-bag" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3a3a44" /><stop offset="0.55" stopColor="#24242b" /><stop offset="1" stopColor="#141418" />
        </linearGradient>
        <linearGradient id="bb-hood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0454c" /><stop offset="1" stopColor="#b51a21" />
        </linearGradient>
        <linearGradient id="bb-head" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbf6ea" /><stop offset="1" stopColor="#d9d0bc" />
        </linearGradient>
        <linearGradient id="bb-pants" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b4b57" /><stop offset="1" stopColor="#2b2b33" />
        </linearGradient>
        <linearGradient id="bb-laptop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9c9d1" /><stop offset="1" stopColor="#7c7c86" />
        </linearGradient>
        <radialGradient id="bb-lamp-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ed2830" stopOpacity="0.5" /><stop offset="1" stopColor="#ed2830" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bb-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" /><stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* floor shadow and lamp glow */}
      <ellipse cx="172" cy="231" rx="150" ry="13" fill="url(#bb-floor)" />
      <circle className="bb-glow" cx="302" cy="190" r="46" fill="url(#bb-lamp-glow)" />

      {/* plant */}
      <g transform="translate(12 128)">
        <g className="bb-leaf"><path d="M30 78 C8 62 4 32 20 6 C34 26 40 54 30 78Z" fill="#3f7d4e" /><path d="M30 78 C26 50 22 28 20 6" stroke="#2c5a38" strokeWidth="1.5" fill="none" /></g>
        <g className="bb-leaf" style={{ animationDelay: "-2s" }}><path d="M34 78 C52 56 60 34 52 10 C36 28 30 54 34 78Z" fill="#54a066" /></g>
        <g className="bb-leaf" style={{ animationDelay: "-4s" }}><path d="M30 80 C14 70 2 58 0 42 C16 46 30 60 30 80Z" fill="#2f6a3e" /></g>
        <path d="M14 78 h36 l-5 30 h-26z" fill="#d9d0bc" /><path d="M14 78 h36 l-1 7 h-34z" fill="#efe8d6" />
      </g>

      {/* mushroom lamp */}
      <g transform="translate(276 158)">
        <rect x="23" y="20" width="8" height="46" rx="3" fill="#e8e1cf" />
        <path d="M4 26 C4 4 50 4 50 26 Z" fill="#f4eee0" />
        <path d="M10 22 C14 10 28 8 36 10" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
        <ellipse cx="27" cy="26" rx="23" ry="4" fill="#ed2830" opacity="0.55" className="bb-glow" />
      </g>

      {/* bean bag */}
      <path d="M34 206 C22 156 78 118 142 124 C210 118 282 138 294 198 C298 222 256 232 166 232 C76 232 40 226 34 206Z" fill="url(#bb-bag)" />
      <path d="M56 160 C80 134 120 128 150 130" stroke="#5a5a66" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.55" />
      <path d="M52 200 C120 214 220 214 288 196" stroke="#ed2830" strokeWidth="1.6" strokeDasharray="4 5" fill="none" opacity="0.7" />

      {/* character */}
      <g className="bb-breathe">
        {/* legs */}
        <path d="M168 176 C196 168 226 170 238 178 L236 196 C222 194 196 196 170 198Z" fill="url(#bb-pants)" />
        <rect x="222" y="176" width="20" height="30" rx="8" fill="url(#bb-pants)" transform="rotate(-6 232 190)" />
        <path d="M222 198 h34 a7 7 0 0 1 7 7 v3 h-41z" fill="#f4eee0" /><path d="M222 206 h41" stroke="#ed2830" strokeWidth="2.5" />
        {/* torso (hoodie) */}
        <path d="M118 124 C116 104 134 96 150 98 C172 98 184 112 184 132 L182 178 C160 188 132 186 118 176Z" fill="url(#bb-hood)" />
        <path d="M128 104 C140 118 160 118 172 104" stroke="#8f1218" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M122 120 C120 140 122 160 126 172" stroke="#fff" strokeWidth="3" opacity="0.18" strokeLinecap="round" fill="none" />
        {/* arm reaching the laptop */}
        <path d="M168 120 C188 130 196 146 200 160" stroke="#d2232a" strokeWidth="15" strokeLinecap="round" fill="none" />
        <path d="M168 120 C188 130 196 146 200 160" stroke="#f0454c" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.5" />
        <circle cx="202" cy="162" r="7" fill="#eee6d3" />
      </g>

      {/* laptop: the back of the lid faces us */}
      <g className="bb-type">
        <g transform="rotate(-10 196 140)">
          <rect x="172" y="120" width="60" height="42" rx="5" fill="url(#bb-laptop)" />
          <rect x="172" y="120" width="60" height="42" rx="5" fill="none" stroke="#fff" strokeOpacity="0.35" />
          <circle cx="202" cy="141" r="5" fill="#ed2830" />
          <path d="M199 138 h5 a2.5 2.5 0 0 1 0 5 h-3 v3" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <rect x="168" y="160" width="68" height="5" rx="2.5" fill="#6f6f7a" />
        </g>
      </g>

      {/* head */}
      <g className="bb-nod">
        <path d="M119 68 L136 56 H186 L172 68Z" fill="#fffdf6" />
        <path d="M172 68 L186 56 V100 L172 112Z" fill="#c9bfa8" />
        <rect x="119" y="68" width="53" height="44" rx="9" fill="url(#bb-head)" />
        <path d="M119 68 L136 56 H186 L172 68Z" fill="#fffdf6" opacity="0.6" />
        {/* headphones */}
        <path d="M124 70 C124 42 178 40 180 66" stroke="#ed2830" strokeWidth="6" strokeLinecap="round" fill="none" />
        <rect x="112" y="76" width="13" height="24" rx="6" fill="#ed2830" /><rect x="112" y="76" width="5" height="24" rx="2.5" fill="#ff6a70" opacity="0.7" />
        <rect x="171" y="74" width="13" height="24" rx="6" fill="#b51a21" />
        {/* face */}
        <g className="bb-blink"><ellipse cx="137" cy="90" rx="3.4" ry="4.4" fill="#1b1b20" /><ellipse cx="157" cy="90" rx="3.4" ry="4.4" fill="#1b1b20" /></g>
        <ellipse cx="129" cy="100" rx="4.5" ry="2.6" fill="#f08a8e" opacity="0.55" /><ellipse cx="165" cy="100" rx="4.5" ry="2.6" fill="#f08a8e" opacity="0.55" />
        <path d="M143 98 Q147 102 151 98" stroke="#1b1b20" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>

      {/* sticky note */}
      <g transform="translate(58 104) scale(0.85)">
        <g className="bb-note">
          <path d="M0 0 h46 v44 l-8 8 h-38z" fill="#f6d76b" />
          <path d="M38 52 v-8 h8z" fill="#d9b94f" />
          <path d="M8 13 h30 M8 23 h24 M8 33 h18" stroke="#8a6d1c" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
          <circle cx="23" cy="-2" r="3.2" fill="#ed2830" />
        </g>
      </g>

      {/* drifting rupee signs */}
      <g fill="#ed2830" fontFamily="system-ui, sans-serif" fontWeight="700" fontSize="14">
        <text className="bb-float" x="196" y="104">₹</text>
        <text className="bb-float" x="214" y="96">₹</text>
        <text className="bb-float" x="232" y="108">₹</text>
      </g>
    </svg>
  );
}
