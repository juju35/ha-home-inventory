// The boxes of the drawing, by their label.
export const SCENE_BOXES = ["A1", "A2", "B1", "B2", "C1"];
export function scene(n, d) {
  const id = n + (d ? "d" : "l"),
    fill = (k) => "url(#" + k + id + ")",
    box = (x, y, w, c, label) =>
      `<g transform="translate(${x} ${y})"><g class="box b-${label}"><rect y="2" width="${w}" height="23" rx="2" fill="#241708" opacity=".36"/><rect width="${w}" height="22" rx="2" fill="${c}"/><rect width="${w}" height="22" fill="${fill("shade")}"/><path d="M1 1h${w - 2}" stroke="#fff" opacity=".5"/><path d="M0 5h${w}" stroke="#432714" opacity=".5"/><rect x="${w / 2 - 5}" width="10" height="9" fill="#ffe4a0" opacity=".55"/><rect x="5" y="9" width="25" height="10" rx="1" fill="#fff9e9"/><text x="8" y="17" font-size="9" font-weight="700" fill="#463427">${label}</text><path d="M${w - 10} 14h6m-6 2h6m-6 2h6" stroke="#382414" opacity=".5"/></g></g>`;
  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="none"><defs>${[
    ["wall", d ? "#1e2b40" : "#ecf6ff", d ? "#37445b" : "#c3dcee"],
    ["wood", "#edbb81", "#99542e"],
    ["shade", "#ffffff17", "#2c151448"],
  ]
    .map(
      ([k, a, b]) =>
        `<linearGradient id="${k + id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
    )
    .join(
      "",
    )}<pattern id="floor${id}" width="56" height="10" patternUnits="userSpaceOnUse"><rect width="56" height="10" fill="${fill("wood")}"/><path d="M0 0h56M0 5h56M22 0v5M48 5v5M7 3q8 -1 12 0m5 5h19" stroke="#593720" opacity=".4" stroke-width=".7"/></pattern></defs>
<rect width="520" height="90" fill="${fill("wall")}"/><path d="M0 64H520V80H0" fill="${d ? "#182436" : "#a6c5dc"}"/><path d="M0 64H520M0 78H520" stroke="#fff" opacity=".5"/><rect y="80" width="520" height="10" fill="${fill("floor")}"/>
<g transform="translate(273 4)"><rect x="3" y="3" width="134" height="75" rx="2" fill="#101321" opacity=".23"/><rect width="134" height="75" fill="${fill("wood")}"/><rect x="5" y="5" width="124" height="65" fill="${d ? "#463343" : "#744832"}"/><path d="M9 8h115M9 39h115" stroke="${d ? "#ffcd79" : "#d18a51"}" stroke-width="3"/>${[0, 1].map((r) => [0, 1].map((c) => box(10 + c * 59, 12 + r * 32, 55, ["#dc9953", "#69a8aa", "#7095c8", "#dd985a"][r * 2 + c], ["A1", "A2", "B1", "B2"][r * 2 + c])).join("")).join("")}<rect y="34" width="134" height="5" fill="${fill("wood")}"/><path d="M1 1h132M1 35h132M1 70h132" stroke="#ffe2b9"/><path d="M2 3v65M131 7v64" stroke="#935831"/></g>
<ellipse cx="469" cy="80" rx="43" ry="3" fill="#191727" opacity=".2"/>${box(421, 57, 51, "#eeb064", "C1")}<g transform="translate(492 63)">${[-55, -30, 0, 30, 55].map((a, i) => `<path transform="rotate(${a})" d="M0 2Q-10 -13 0 -${14 + (i % 3) * 4}Q9 -12 0 2" fill="${["#419277", "#2b745a", "#65ad7e", "#318e72", "#79ba83"][i]}"/>`).join("")}<path d="M-11 0h22l-3 16H-8Z" fill="#bb6449"/><rect x="-12" width="24" height="5" rx="1" fill="#eb926a"/></g></svg>`;
}
