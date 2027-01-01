"""Reproducible browser tests and screenshots with a mock Home Assistant."""

import os
from pathlib import Path

from gif import record_gif
from playwright.sync_api import sync_playwright

ROOT = Path("custom_components/home_inventory/frontend")
SHOTS = Path("screenshots")
SHOTS.mkdir(exist_ok=True)
ICONS = Path("test/icons.json").read_text()
HTML = """<!doctype html><meta charset="utf-8"><style>
body{margin:0;width:520px;font:15px Roboto,sans-serif;overflow-anchor:none}
body.dark{--primary-text-color:#eff4fa;--card-background-color:#1d2735;background:#0c121c}
ha-icon,svg{display:block;width:24px;height:24px}
</style><script>
const icons=ICONS;
customElements.define("ha-icon",class extends HTMLElement{
 connectedCallback(){this.style.display="flex";this.innerHTML='<svg style="width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)" viewBox="0 0 24 24"><path fill="currentColor" d="'+icons[this.getAttribute("icon").slice(4)]+'"/></svg>'}
});
customElements.define("ha-card",class extends HTMLElement{
 connectedCallback(){queueMicrotask(()=>{if(!this.shadowRoot)this.attachShadow({mode:"open"}).innerHTML="<slot></slot>"})}
});
const items=["USB cable","USB adapter","Headphones","Camera","Notebook"].map((name,i)=>({
 name,room:i<3?"Garage":i===3?"Office":"Living room",cupboard:i<3?"Shelf 2":"Drawer",box:i<3?"B2":"A1",
 label:String(i<3?1:i).repeat(32),key:String(i).repeat(32),quantity:i===0?3:1
}));
const hass={language:"en",themes:{darkMode:false},user:{id:"test",is_admin:true},
connection:{async subscribeMessage(send){send({revision:1,items});return ()=>{}}},async callWS(msg){window.last=msg}};
function mount(tag,dark){
 document.body.classList.toggle("dark",dark);
 window.card=document.createElement(tag);document.body.replaceChildren(card);
 card.setConfig({});card.hass={...hass,themes:{darkMode:dark}};
}
</script><script src="/home_inventory_static/home-inventory-card.js"></script><body></body>""".replace("ICONS", ICONS)


def route(request):
    path = request.request.url.split("?")[0].split("/")[-1]
    if path and (ROOT / path).is_file():
        request.fulfill(path=ROOT / path, content_type="text/javascript")
    elif not path:
        request.fulfill(body=HTML, content_type="text/html")
    else:
        request.abort()


def render(page, dark):
    def shot(name):
        page.evaluate("""() => {
          function freeze(root) {
            for (const animation of root.getAnimations()) {
              animation.pause();
              animation.currentTime=0;
            }
            for (const el of root.querySelectorAll("*")) if (el.shadowRoot) freeze(el.shadowRoot);
          }
          freeze(document);
        }""")
        page.locator("ha-card").screenshot(
            path=SHOTS / (name + ("-dark" if dark else "") + ".png"), animations="disabled"
        )

    for tag in ("home-inventory-mini-card", "home-inventory-card"):
        page.evaluate("([tag,dark])=>mount(tag,dark)", [tag, dark])
        page.evaluate("""() => {
          const root=card.shadowRoot, sheet=root.querySelector("style").sheet;
          if (!sheet.cssRules.length || !sheet.cssRules[sheet.cssRules.length-1].cssText.includes("@container"))
            throw Error("incomplete card stylesheet");
          const height=selector=>root.querySelector(selector).getBoundingClientRect().height;
          if (height("header")!==90 || height("header i")!==40) throw Error("header size");
          if (card.mini && height("ha-card")!==90) throw Error("mini ground bar");
        }""")
        if "mini" in tag:
            shot("mini")
            button = page.locator("[data-do=toggle]")
            for state in ("expand", "collapse"):
                assert button.locator("ha-icon").get_attribute("icon") == "mdi:arrow-" + state
                assert button.evaluate("""button => {
                  const b=button.getBoundingClientRect(), h=button.parentElement.getBoundingClientRect();
                  return b.width===24 && b.height===24 && h.right-b.right===5 && b.top-h.top===5 &&
                    getComputedStyle(button).borderRadius==='50%';
                }""")
                button.press("Enter")
                assert button.evaluate("b=>b.matches(':focus')")
            button.click()
            assert page.evaluate("card.expanded")
            page.evaluate("document.body.click()")
            assert not page.evaluate("card.expanded")
            button.click()
        page.evaluate("""() => {
          document.body.style.paddingTop='900px';
          window.scrollTo(0,document.body.scrollHeight);
          const y=window.scrollY, row=card.card.querySelector('.row'),height=card.offsetHeight;
          for(let i=0;i<100;i++)card.hass={...card.hass};
          if(!row||row!==card.card.querySelector('.row')||height!==card.offsetHeight||window.scrollY!==y)throw Error('layout shift');
          card.items=card.items.map(item=>({...item, invisible:1e-5}));
          card.draw();if(row!==card.card.querySelector('.row'))throw Error('same content');
          card.items=card.items.map(item=>({...item, quantity:item.quantity+1}));
          card.draw();
          if(row===card.card.querySelector('.row')||window.scrollY!==y)throw Error('visible redraw');
          card.items=items;card.draw();
          document.body.style.paddingTop='';
        }""")
    shot("rooms")
    page.evaluate("document.body.style.width='320px'")
    assert page.evaluate("card.card.scrollWidth<=card.card.clientWidth")
    page.evaluate("document.body.style.width='520px'")
    search = page.locator("input[type=search]")
    search.fill("USB")
    assert page.locator(".row").count() == 2
    shot("search")
    search.fill("")
    for _ in range(3):
        page.locator(".row").first.click()
    shot("box")
    record_gif(page, "home-inventory-card", "box-out" + ("-dark" if dark else ""), 6000)
    page.locator("[data-do=label]").click()
    image = page.locator("dialog img")
    image.wait_for(timeout=4000)
    assert (
        page.evaluate("""async()=>{const img=card.dialog.querySelector('img');await img.decode();
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      c.getContext('2d').drawImage(img,0,0);
      const file=await new Promise(resolve=>c.toBlob(resolve));
      return (await scanBox(file,items)).join('/') }""")
        == "Garage/Shelf 2/B2"
    )
    page.locator("[data-do=cancel]").click()
    page.locator("[data-do=add]").click()
    page.locator("[name=name]").fill("Test")
    page.locator("form button").first.click()
    assert page.evaluate("window.last.fields.box") == "B2"
    page.evaluate("card.hass={...card.hass,user:{id:'guest',is_admin:false}}")
    assert page.locator(".row").count() == 0


with sync_playwright() as pw:
    engine = os.getenv("ENGINE", "chromium")
    browser = getattr(pw, engine).launch(
        executable_path=os.getenv("BROWSER_PATH"), args=["--disable-partial-raster"] if engine == "chromium" else []
    )
    page = browser.new_page(viewport={"width": 520, "height": 780})
    page.route("**/*", route)
    errors = []

    def report_error(error):
        """Route browser exceptions through a Python callback on every Playwright version."""
        errors.append(str(error))

    page.on("pageerror", report_error)
    page.goto("https://mock.invalid/")
    for dark in (False, True):
        render(page, dark)
    page.evaluate("mount('home-inventory-card',false);card.hass={...hass,language:'fr'}")
    page.get_by_text("Inventaire", exact=True).wait_for(timeout=5000)
    page.evaluate("""() => {
      const editor=card.constructor.getConfigElement();
      editor.hass=card.hass;editor.setConfig({title:'Garage'});
      if(editor.shadowRoot.querySelector('input').value!=='Garage')throw Error('editor');
    }""")
    browser.close()
    assert not errors, errors
