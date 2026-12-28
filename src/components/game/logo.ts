/** One text-free vector source for the inline logo, icons and career image. */
export const LOGO_GREEN = "#005C33";
export const LOGO_GOLD = "#E09A1F";
export const LOGO_BODY = `
<path d="M40 32 Q128 12 216 32 L212 118 C208 174 178 211 128 242 C78 211 48 174 44 118 Z" fill="#005C33" stroke="#C07F00" stroke-width="12" stroke-linejoin="round"/>
<path d="M40 32 Q128 12 216 32 L212 118 C208 174 178 211 128 242 C78 211 48 174 44 118 Z" fill="none" stroke="#E09A1F" stroke-width="5" stroke-linejoin="round"/>
<!-- Stadium bowl: tiers, pitch and open roof. -->
<g fill="#E09A1F">
<path d="M66 61 C68 42 187 42 190 61 L190 77 C186 100 72 100 66 77 Z"/>
<ellipse cx="128" cy="61" rx="62" ry="20"/>
</g>
<g fill="none" stroke="#005C33" stroke-width="3">
<ellipse cx="128" cy="61" rx="48" ry="12"/>
<path d="M72 71 Q128 95 184 71 M73 79 Q128 101 183 79"/>
<path d="M87 46 L96 54 M110 42 L114 50 M146 42 L142 50 M169 46 L160 54 M79 59 L88 61 M177 59 L168 61"/>
</g>
<path d="M106 56 L150 56 L158 66 L98 66 Z" fill="#005C33"/>
<!-- Five smooth switchback bends, linking the grounds. -->
<path d="M128 88 C170 94 190 105 167 115 C149 123 81 117 80 130 C79 145 176 135 174 151 C172 166 89 155 92 174 C94 185 152 181 153 194 C154 204 128 207 128 218" fill="none" stroke="#E09A1F" stroke-width="11" stroke-linecap="round"/>
<!-- Floodlights: poles and six white lamps per head. -->
${(
  [
    [75, 43],
    [181, 43],
    [57, 65],
    [199, 65],
    [184, 111],
    [68, 137],
    [186, 158],
    [81, 180],
  ] as const
)
  .map(
    ([x, y]) =>
      `<g><path d="M${x} ${y}v-15" stroke="#E09A1F" stroke-width="2.5"/><rect x="${x - 7}" y="${y - 22}" width="14" height="8" rx="1" fill="#E09A1F"/><g fill="#fff">${[0, 1, 2].flatMap((c) => [0, 1].map((r) => `<circle cx="${x - 4 + c * 4}" cy="${y - 20 + r * 4}" r="1.1"/>`)).join("")}</g></g>`,
  )
  .join("")}
<!-- Humble non-league ground: clubhouse, covered stand and terraces. -->
<g fill="#E09A1F">
<path d="M105 202 L117 196 L143 196 L150 203 Z"/>
<path d="M109 203 H146 V213 H109 Z"/>
<path d="M96 211 L128 205 L160 211 L157 215 H99 Z"/>
<path d="M103 215 H106 V226 H103 Z M150 215 H153 V226 H150 Z"/>
</g>
<g fill="none" stroke="#E09A1F" stroke-width="2.5"><path d="M107 219 H149 M109 223 H147 M113 227 H143"/></g>
<path d="M123 202 H130 V208 H123 Z M137 202 H142 V207 H137 Z" fill="#005C33"/>
`;

export function logoSvg(background = false): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${background ? `<rect width="256" height="256" fill="${LOGO_GREEN}"/>` : ""}${LOGO_BODY}</svg>`;
}
