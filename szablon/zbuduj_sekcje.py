"""Motyw Shopify z OSOBNYMI sekcjami – każdy tekst i zdjęcie edytowalne w Dostosuj (edytor motywu).
Użycie:  python3 zbuduj_sekcje.py ../drukarka/src.html ../drukarka/img Nostalio drukarka-zdjec-nostalio
Wynik:   szablon/<Nazwa>_sekcje.zip
"""
import json, os, re, sys, zipfile
from bs4 import BeautifulSoup, NavigableString, Tag

src, imgdir, name, handle = sys.argv[1:5]
html = open(src, encoding='utf-8').read()
head = html.split('<head>', 1)[1].split('</head>', 1)[0]
style = head.split('<style>', 1)[1].split('</style>', 1)[0]
links = '\n'.join(l for l in head.splitlines() if l.strip().startswith('<link'))
body = html.split('<body>', 1)[1].split('</body>', 1)[0]
title = re.search(r'<title>(.*?)</title>', head).group(1)

MAIN_OPEN = '<main id="kwHome" class="kw-page on">'
pre, rest = body.split(MAIN_OPEN, 1)
main_inner, after = rest.split('</main>', 1)
script = after[after.index('<script>') + 8: after.rindex('</script>')]
after_html = after[:after.index('<script>')]
footer = re.search(r'<footer class="kw-footer">.*?</footer>', after_html, re.S).group(0)
glob = after_html.replace(footer, '').replace('<!-- POLICY PAGES -->\n<main id="kwPages"></main>', '')

# podział main na sekcje po komentarzach <!-- NAZWA -->
parts = re.split(r'<!-- ([^>]+?) -->', main_inner)
chunks = [(parts[i].strip(), parts[i + 1]) for i in range(1, len(parts), 2)]
NAMES = {'HERO': ('produkt', 'Produkt i zestawy'), 'PROBLEM': ('problem', 'Problem'),
         'USES': ('komu', 'Komu sprawisz radość'), 'SOLUTION': ('rozwiazanie', 'Rozwiązanie'),
         'HOW IT WORKS': ('kroki', 'W 3 krokach'), 'WHAT YOU GET': ('zestaw', 'Co dostajesz'),
         'COMPARE': ('porownanie', 'Tabela porównawcza'), 'REVIEWS': ('opinie', 'Opinie'),
         'ADULT': ('dla-kogo', 'Nie tylko dla…'), 'FAQ': ('faq', 'FAQ – pytania')}

INLINE = {'b', 'strong', 'i', 'em', 'span', 'br', 'a', 's', 'small', 'u'}
SKIP_IDS = True

def is_leaf_text(el):
    if not isinstance(el, Tag) or el.name in ('script', 'style', 'svg', 'img'):
        return False
    if el.find_parent('svg'):
        return False
    if el.get('id') or el.find(id=True):
        return False
    if el.find_parent(class_='kw-pay') or 'kw-pay' in (el.get('class') or []):
        return False
    own_text = any(isinstance(c, NavigableString) and c.strip() for c in el.children)
    for d in el.descendants:
        if isinstance(d, Tag) and (d.name not in INLINE or ((d.get('class') or d.get('style')) and not own_text)):
            return False
    t = el.get_text(strip=True)
    return len(t) > 2

def label_of(txt):
    t = re.sub(r'\s+', ' ', txt).strip()
    return (t[:42] + '…') if len(t) > 43 else t

def make_editable(chunk_html, sid, extra_settings=None):
    soup = BeautifulSoup(chunk_html, 'html.parser')
    settings, n, ni = [], 0, 0
    # zdjęcia
    for img in soup.find_all('img'):
        s = img.get('src', '')
        m = re.match(r'\{\{IMG\}\}/(.+)', s)
        if not m:
            continue
        ni += 1
        f = m.group(1)
        img['src'] = "{%% if section.settings.img%d %%}{{ section.settings.img%d | image_url: width: 1400 }}{%% else %%}{{ '%s' | asset_url }}{%% endif %%}" % (ni, ni, f)
        settings.append({"type": "image_picker", "id": "img%d" % ni, "label": "Zdjęcie %d (teraz: %s)" % (ni, f)})
    # teksty: najwyżej położone elementy z samym tekstem
    done = set()
    for el in list(soup.find_all(True)):
        if id(el) in done or not is_leaf_text(el):
            continue
        par = el.parent
        if par is not None and is_leaf_text(par):
            continue
        n += 1
        inner = el.decode_contents().strip()
        sid_t = 't%d' % n
        plain = el.get_text(' ', strip=True)
        typ = 'textarea' if len(inner) > 90 else 'text'
        settings.append({"type": typ, "id": sid_t, "label": label_of(plain), "default": inner})
        for d in list(el.descendants):
            done.add(id(d))
        el.clear()
        el.append(NavigableString('{{ section.settings.%s }}' % sid_t))
    out = str(soup).replace('viewbox=', 'viewBox=')
    return out, settings + (extra_settings or [])

ASSIGN = "{%- assign kw_img = 'logo-ikona.png' | asset_url | split: 'logo-ikona.png' | first | remove_last: '/' -%}\n"

def section_file(html_liquid, sname, settings, blocks=None, extra=''):
    schema = {"name": sname, "settings": settings}
    if blocks:
        schema["blocks"] = blocks
        schema["max_blocks"] = 30
    schema["presets"] = [{"name": sname}]
    h = html_liquid.replace('{{IMG}}', '{{ kw_img }}')
    return ASSIGN + h + extra + "\n{% schema %}\n" + json.dumps(schema, ensure_ascii=False, indent=2) + "\n{% endschema %}\n"

F, order, tmpl_sections = {}, [], {}

# --- dane z JS (galeria, opinie, FAQ) do edycji
def js_array(var):
    m = re.search(r'var %s=(\[.*?\n\]);' % var, script, re.S)
    return json.loads(m.group(1)) if m else []
gallery = js_array('gallery')
reviews = js_array('R')
faq_js = re.search(r'var F=(\[.*?\n\]);', script, re.S).group(1)
faq = json.loads(re.sub(r'"\+EMAIL\+"', 'EMAILX', faq_js))
email = re.search(r'var EMAIL="([^"]+)"', script).group(1)
faq = [[q, a.replace('EMAILX', email)] for q, a in faq]

for key, chunk in chunks:
    k = key.split(':')[0].strip()
    if k.startswith('FINAL CTA'):
        sid, sname = 'wyprzedaz', 'Wyprzedaż z licznikiem'
    else:
        sid, sname = NAMES.get(k, (re.sub(r'[^a-z]+', '-', k.lower()).strip('-'), k.title()))
    extra_settings, blocks, extra_js = [], None, ''
    if sid == 'produkt':
        for i, g in enumerate(gallery, 1):
            extra_settings += [{"type": "image_picker", "id": "g%d" % i, "label": "Galeria – zdjęcie %d (teraz: %s)" % (i, g[0])},
                               {"type": "text", "id": "gc%d" % i, "label": "Galeria – podpis %d" % i, "default": g[1]}]
        items = ",".join(
            "[{%% if section.settings.g%d %%}{{ section.settings.g%d | image_url: width: 1400 | json }}{%% else %%}%s{%% endif %%},{{ section.settings.gc%d | json }}]"
            % (i, i, json.dumps(g[0]), i) for i, g in enumerate(gallery, 1))
        extra_js = "<script>window.KW_GALLERY=[%s];</script>" % items
    if sid == 'opinie':
        blocks = [{"type": "opinia", "name": "Opinia", "settings": [
            {"type": "text", "id": "imie", "label": "Imię", "default": "Anna"},
            {"type": "text", "id": "miasto", "label": "Miasto", "default": "Warszawa"},
            {"type": "image_picker", "id": "foto", "label": "Zdjęcie od klienta"},
            {"type": "text", "id": "foto_plik", "label": "Albo nazwa zdjęcia z motywu"},
            {"type": "textarea", "id": "tekst", "label": "Treść opinii", "default": "Świetny produkt!"}]}]
        extra_js = ("<script>window.KW_REV=[{%- for b in section.blocks -%}[{{ b.settings.imie | json }},{{ b.settings.miasto | json }},"
                    "{%- if b.settings.foto -%}{{ b.settings.foto | image_url: width: 800 | json }}{%- else -%}{{ b.settings.foto_plik | json }}{%- endif -%},\"\","
                    "{{ b.settings.tekst | json }}]{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}];</script>")
    if sid == 'faq':
        blocks = [{"type": "pytanie", "name": "Pytanie", "settings": [
            {"type": "text", "id": "q", "label": "Pytanie", "default": "Pytanie?"},
            {"type": "textarea", "id": "a", "label": "Odpowiedź", "default": "Odpowiedź."}]}]
        extra_js = ("<script>window.KW_FAQ=[{%- for b in section.blocks -%}[{{ b.settings.q | json }},{{ b.settings.a | json }}]"
                    "{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}];</script>")
    body_l, settings = make_editable(chunk, sid, extra_settings)
    F['sections/%s.liquid' % sid] = section_file(body_l, sname, settings, blocks, extra_js)
    entry = {"type": sid, "settings": {}}
    if sid == 'opinie':
        entry["blocks"] = {"r%d" % i: {"type": "opinia", "settings": {"imie": r[0], "miasto": r[1], "foto_plik": r[2], "tekst": r[4]}} for i, r in enumerate(reviews, 1)}
        entry["block_order"] = ["r%d" % i for i in range(1, len(reviews) + 1)]
    if sid == 'faq':
        entry["blocks"] = {"f%d" % i: {"type": "pytanie", "settings": {"q": f[0], "a": f[1]}} for i, f in enumerate(faq, 1)}
        entry["block_order"] = ["f%d" % i for i in range(1, len(faq) + 1)]
    tmpl_sections[sid] = entry
    order.append(sid)

# nagłówek i stopka jako sekcje statyczne
h_l, h_set = make_editable(pre, 'naglowek')
F['sections/naglowek.liquid'] = section_file(h_l, 'Nagłówek i pasek', h_set)
f_l, f_set = make_editable(footer, 'stopka')
F['sections/stopka.liquid'] = section_file(f_l, 'Stopka', f_set)

# JS: dane z sekcji + każdy blok w try/catch (usunięta sekcja nie psuje reszty)
js = script
js = js.replace('function kwSrc(f){return KWI[f]||IMG+"/"+f}', 'function kwSrc(f){if(!f)return "";if(/^(https?:)?\\/\\//.test(f))return f;return KWI[f]||IMG+"/"+f}')
js = re.sub(r'var gallery=\[', 'var gallery=window.KW_GALLERY||[', js, count=1)
js = re.sub(r'var R=\[', 'var R=window.KW_REV||[', js, count=1)
js = re.sub(r'var F=\[', 'var F=window.KW_FAQ||[', js, count=1)
js = js.replace('var IMG="{{IMG}}";', 'var IMG="{{ kw_img }}";')
old = 'window.kwGoCheckout=function(){if(!kwShipData())return;window.location.href=CHECKOUT_URL};'
assert old in js
js = js.replace(old, '''window.kwGoCheckout=function(){
  var V=window.KW_VARIANTS||{},m={};cart.forEach(function(i){var id=V[i.f]||window.KW_VARIANT;if(id)m[id]=(m[id]||0)+i.qty});
  var ps=Object.keys(m).map(function(k){return k+":"+m[k]});
  if(!ps.length){window.location.href="/cart";return}
  var sd=kwShipData();if(!sd)return;
  var q="?attributes[Dostawa]="+encodeURIComponent(sd.t==="kurier"?"Kurier InPost":"Paczkomat InPost")+(sd.t==="paczkomat"?"&attributes[Paczkomat]="+encodeURIComponent(sd.c)+"&note="+encodeURIComponent("Paczkomat: "+sd.c):"");
  window.location.href="/cart/"+ps.join(",")+q};''')
# --- natywna kasa Shopify: koszyk synchronizowany z koszykiem Shopify, przycisk "Realizuj zakup"
# to zwykły formularz z name="checkout" -> aplikacje (np. InPost by Progus) mogą pokazać wybór paczkomatu
BTN = '<button class="kw-btn full" id="kwCheckout" onclick="kwShipModal(true)">Realizuj zakup</button>'
assert BTN in glob, 'brak przycisku kasy'
glob = glob.replace(BTN, '<form action="/cart" method="post" id="kwCoForm" style="margin:0"><button type="submit" name="checkout" class="kw-btn full" id="kwCheckout">Realizuj zakup</button></form>')
m_save = re.search(r'function save\(\)\{try\{localStorage\.setItem\("\w+",JSON\.stringify\(cart\)\)\}catch\(e\)\{\}\}', js)
assert m_save, 'brak save()'
SYNC = ('var kwSyncP=Promise.resolve(),kwSyncT=null;\n'
        'function kwSync(){clearTimeout(kwSyncT);kwSyncP=new Promise(function(res){kwSyncT=setTimeout(function(){'
        'var V=window.KW_VARIANTS||{},mm={};cart.forEach(function(i){var id=V[i.f]||window.KW_VARIANT;if(id)mm[id]=(mm[id]||0)+i.qty});'
        'fetch("/cart/clear.js",{method:"POST"}).then(function(){var it=Object.keys(mm).map(function(k){return{id:+k,quantity:mm[k]}});'
        'return it.length?fetch("/cart/add.js",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:it})}):0}).then(res,res)},200)});return kwSyncP}\n')
js = js.replace(m_save.group(0), SYNC + m_save.group(0)[:-1] + ';kwSync()}')
js = js.replace('drawCart();\n', 'drawCart();\nif(cart.length)kwSync();\n', 1)
SUBMIT = ('\n/* NATYWNA KASA */\n'
          'document.getElementById("kwCoForm").addEventListener("submit",function(e){var f=this;if(f._ok)return;e.preventDefault();'
          'kwSyncP.then(function(){f._ok=1;var b=f.querySelector("[name=checkout]");if(f.requestSubmit&&b)f.requestSubmit(b);else f.submit()})});\n')
js = js.rstrip()
js = js[:-len('})();')] + SUBMIT + '})();'
inner = js.strip()
assert inner.startswith('(function(){') and inner.endswith('})();')
inner = inner[len('(function(){'):-len('})();')]
segs = re.split(r'\n(?=/\* )', inner)
js = '(function(){\n' + '\n'.join('try{\n%s\n}catch(e){console.warn("kw",e)}' % s for s in segs) + '\n})();'
# zmienne potrzebne w wielu blokach muszą być globalne w IIFE – var w try jest i tak w zasięgu funkcji
glob_l = glob.replace('{{IMG}}', '{{ kw_img }}')

F['layout/theme.liquid'] = ('<!doctype html>\n<html lang="pl">\n<head>\n<meta charset="utf-8">\n'
  '<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>{{ page_title }}</title>\n'
  '{%- if page_description -%}<meta name="description" content="{{ page_description | escape }}">{%- endif -%}\n'
  + links + '\n<style>' + style + '</style>\n{{ content_for_header }}\n</head>\n<body>\n' + ASSIGN +
  "{%- assign kw_p = product -%}{%- if kw_p == blank -%}{%- assign kw_p = all_products['" + handle + "'] -%}{%- endif -%}\n"
  "<script>window.KW_VARIANT={{ kw_p.selected_or_first_available_variant.id | json }};window.KW_VARIANTS={ {%- for v in kw_p.variants -%}{{ v.title | json }}:{{ v.id }}{% unless forloop.last %},{% endunless %}{%- endfor -%} };</script>\n"
  "{% section 'naglowek' %}\n" + MAIN_OPEN + "\n{{ content_for_layout }}\n</main>\n<main id=\"kwPages\"></main>\n{% section 'stopka' %}\n"
  + glob_l + '\n<script>\n' + js + '\n</script>\n</body>\n</html>\n')

tpl = {"sections": tmpl_sections, "order": order}
F['templates/index.json'] = json.dumps(tpl, ensure_ascii=False, indent=2)
F['templates/product.json'] = json.dumps(tpl, ensure_ascii=False, indent=2)
simple = '''{%- if template.name == 'cart' -%}<div class="kw-container" style="padding:40px 16px"><h1>Koszyk</h1>{%- if cart.item_count > 0 -%}<form action="{{ routes.cart_url }}" method="post">{%- for item in cart.items -%}<p>{{ item.product.title }} × <input type="number" name="updates[]" value="{{ item.quantity }}" min="0" style="width:60px"> – {{ item.final_line_price | money }}</p>{%- endfor -%}<p><b>Razem: {{ cart.total_price | money }}</b></p><button class="kw-btn" name="checkout">Przejdź do płatności</button></form>{%- else -%}<p>Koszyk jest pusty.</p>{%- endif -%}</div>
{%- elsif template.name == 'page' -%}<div class="kw-container" style="padding:40px 16px"><h1>{{ page.title }}</h1>{{ page.content }}</div>
{%- else -%}<div class="kw-container" style="padding:40px 16px"><h1>Nie znaleziono strony</h1><p><a class="kw-btn" href="{{ routes.root_url }}">Wróć do sklepu</a></p></div>{%- endif -%}
{% schema %}
{"name":"Prosta strona","settings":[]}
{% endschema %}
'''
F['sections/prosta.liquid'] = simple
for t in ['cart', 'page', 'collection', 'list-collections', 'search', 'blog', 'article', '404']:
    F['templates/%s.json' % t] = json.dumps({"sections": {"main": {"type": "prosta", "settings": {}}}, "order": ["main"]})
F['templates/password.liquid'] = '{% layout none %}<!doctype html><html><body style="font-family:sans-serif;text-align:center;padding:60px"><h1>{{ shop.name }}</h1><p>Sklep wkrótce ruszy.</p><form action="/password" method="post"><input type="password" name="password" placeholder="Hasło"> <button>Wejdź</button></form></body></html>'
F['config/settings_schema.json'] = json.dumps([{"name": "theme_info", "theme_name": name + " (sekcje)", "theme_version": "2.0.0",
    "theme_author": name, "theme_documentation_url": "https://example.com", "theme_support_url": "https://example.com"}], indent=2)
F['config/settings_data.json'] = json.dumps({"current": "Default", "presets": {"Default": {}}}, indent=2)
F['locales/pl.default.json'] = '{}'

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '_sekcje.zip')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for k, v in F.items():
        z.writestr(k, v)
    for f in sorted(os.listdir(imgdir)):
        if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
            z.write(os.path.join(imgdir, f), 'assets/' + f)
print('OK', out, os.path.getsize(out) // 1024, 'KB')
for k in F:
    if k.startswith('sections/'):
        n = F[k].count('"id":')
        print(' ', k, 'ustawień:', n)
