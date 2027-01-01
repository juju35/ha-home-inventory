export const inventoryStyle = `
:host{display:block;color:var(--primary-text-color,#202f42);--line:color-mix(in srgb,currentColor 18%,transparent);--blue:#185fa6;container-type:inline-size}
ha-card{display:block;overflow:hidden;background:var(--ha-card-background,var(--card-background-color,#fff));border-radius:var(--ha-card-border-radius,16px)}
.dark,.night{--blue:#9acbff}
header:not(.night){--blue:#185fa6}
header,nav,button,section,footer,i,aside{display:flex;align-items:center;gap:9px}
header{height:90px;position:relative;padding:0 14px;box-sizing:border-box;color:#172b41}
.night{color:#eef5ff}
header>*{position:relative}
.scene{position:absolute;inset:0;width:100%;height:90px}
header i,header div{margin-bottom:10px}
header div{width:37%;overflow:hidden}
header b,header small{display:block;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
header b{font-size:18px}
i{width:40px;height:40px;flex-shrink:0;background:#398df324;color:var(--blue);border-radius:50%;justify-content:center}
small{display:block;color:var(--blue);font-size:14px;margin-top:3px}
em{margin-left:auto;font:600 13px sans-serif;color:var(--blue);padding:4px 9px;border-radius:20px;background:#398df31a;white-space:nowrap}
aside{position:absolute;top:6px;right:6px;gap:4px}
aside em{background:#f2f8ff}header.night aside em{background:#152135}
header div em{display:inline-block;margin-top:3px;padding:2px 8px}
header>.detail{all:unset;box-sizing:border-box;cursor:pointer;position:absolute;z-index:3;top:5px;right:5px;
  width:24px;height:24px;border-radius:50%;display:grid;place-items:center;--mdc-icon-size:16px;
  color:#33506b;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7);
  -webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.night .detail{color:white;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
header .detail:hover{background:rgba(255,255,255,.75)}
.night .detail:hover{background:rgba(255,255,255,.22)}
.detail:focus-visible{outline:2px solid var(--primary-color,#1688dc);outline-offset:1px}
main{padding:14px}nav{margin-bottom:12px}
button,input,select{box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px 11px;min-height:40px;background:transparent;color:inherit;font:inherit;min-width:0}
input{width:100%}button{justify-content:center;cursor:pointer;color:var(--blue);font-weight:500;flex-shrink:0}
button:hover{background:color-mix(in srgb,var(--blue) 8%,transparent)}
section{flex-direction:column;align-items:stretch;max-height:360px;overflow:auto;overscroll-behavior:contain}
.row{text-align:left;color:inherit;border:0;justify-content:flex-start;background:color-mix(in srgb,currentColor 5%,transparent);padding:10px}
.row:hover{background:color-mix(in srgb,var(--blue) 8%,transparent)}
.row span{overflow-wrap:anywhere;min-width:0}
footer{margin-top:12px;flex-wrap:wrap}footer button{flex:1}
dialog{background:var(--card-background-color,#fff);color:var(--primary-text-color,#172b41);border:none;border-radius:14px;width:min(380px,80vw);max-height:75vh;overflow:auto}
dialog::backdrop{background:#0005}dialog img{max-width:100%;max-height:280px;display:block;margin:auto}
form{display:grid;gap:9px}form label{display:block}input[type=checkbox]{width:auto;vertical-align:middle}
output{color:var(--error-color,#c53434)}.warn{color:var(--error-color,#c53434)}
/* The box of the items shown comes out of its shelf. */
.box{transform-origin:27px 22px}
@media (prefers-reduced-motion: no-preference) {
  .out-A1 .b-A1,.out-A2 .b-A2,.out-B1 .b-B1,.out-B2 .b-B2,.out-C1 .b-C1{animation:hi-out 6s ease-in-out infinite}
}
@keyframes hi-out{0%,8%,62%,100%{transform:none}18%,52%{transform:translateY(-2px) scale(1.16)}26%,34%,42%{transform:translateY(-2px) scale(1.16) rotate(-3deg)}30%,38%{transform:translateY(-2px) scale(1.16) rotate(3deg)}}
@container(max-width:410px){header{padding:0 9px;gap:5px}aside{background:var(--card-background-color,#fff);border-radius:16px}header b{font-size:16px}header div{width:calc(52% - 46px)}nav button span,.row>ha-icon{display:none}aside{right:4px}aside em{padding:4px 6px}}
`;
