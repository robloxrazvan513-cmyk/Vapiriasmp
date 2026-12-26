from pathlib import Path
from PIL import Image, ImageDraw
import json, shutil, zipfile

ROOT = Path("resource-pack/build")
if ROOT.exists():
    shutil.rmtree(ROOT)
(ROOT / "assets/minecraft/textures/item").mkdir(parents=True)
(ROOT / "assets/vapiria/textures/gui/tiers").mkdir(parents=True)
(ROOT / "assets/vapiria/textures/font/tiers").mkdir(parents=True)
(ROOT / "assets/vapiria/font").mkdir(parents=True)

def pixel_icon(path, base, accent, symbol):
    im = Image.new("RGBA", (16,16), (0,0,0,0))
    p = im.load()
    # dark-blue pixel-art frame
    for y in range(2,14):
        for x in range(2,14):
            if x in (2,13) or y in (2,13): p[x,y]=(15,35,62,255)
            else: p[x,y]=base
    # compact emblem, readable at Minecraft GUI scale
    for i in range(3,13):
        p[7,i]=accent
        p[i,7]=accent
    for x,y in symbol:
        if 0<=x<16 and 0<=y<16: p[x,y]=accent
    im.save(path)

def badge(path, label, color):
    im=Image.new("RGBA",(64,32),(5,11,23,230))
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((1,1,62,30), radius=6, fill=(8,20,38,255), outline=color, width=2)
    d.text((9,8),label,fill=color,stroke_width=0)
    im.save(path)

# Vanilla item replacements in a clean electric-blue style.
sword=[(7,y) for y in range(2,11)]+[(x,10) for x in range(5,10)]+[(6,11),(7,12),(8,11)]
mace=[(7,y) for y in range(6,14)]+[(5,3),(6,2),(7,2),(8,2),(9,3),(5,4),(9,4),(6,5),(8,5)]
pixel_icon(ROOT/"assets/minecraft/textures/item/diamond_sword.png",(20,45,78,255),(65,195,255,255),sword)
pixel_icon(ROOT/"assets/minecraft/textures/item/mace.png",(28,36,58,255),(104,221,255,255),mace)
pixel_icon(ROOT/"assets/vapiria/textures/gui/tiers/sword.png",(12,25,48,255),(65,195,255,255),sword)
pixel_icon(ROOT/"assets/vapiria/textures/gui/tiers/mace.png",(12,25,48,255),(104,221,255,255),mace)
pixel_icon(ROOT/"assets/vapiria/textures/gui/tiers/tnt.png",(48,18,24,255),(255,95,95,255),[(x,y) for x in range(5,11) for y in range(5,11) if (x+y)%2==0])

palette={"1":(255,210,75,255),"2":(65,195,255,255),"3":(183,112,255,255),"4":(87,224,153,255),"5":(255,151,66,255),"6":(190,205,220,255)}
font_providers=[]
glyph_map={}
glyph_index=0xE001
for tier in range(1,7):
    for prefix in ("HT","LT"):
        label=f"{prefix}{tier}"
        badge_path=ROOT/f"assets/vapiria/textures/gui/tiers/{label.lower()}.png"
        badge(badge_path,label,palette[str(tier)])
        font_path=ROOT/f"assets/vapiria/textures/font/tiers/{label.lower()}.png"
        shutil.copyfile(badge_path,font_path)
        glyph=chr(glyph_index)
        glyph_map[label]=glyph
        font_providers.append({
            "type":"bitmap",
            "file":f"vapiria:font/tiers/{label.lower()}.png",
            "height":8,
            "ascent":7,
            "chars":[glyph]
        })
        glyph_index += 1
(ROOT/"assets/vapiria/font/tiers.json").write_text(
    json.dumps({"providers":font_providers},ensure_ascii=False,indent=2),
    encoding="utf-8"
)
(ROOT/"tier-glyphs.json").write_text(
    json.dumps({k:f"U+{ord(v):04X}" for k,v in glyph_map.items()},indent=2),
    encoding="utf-8"
)

icon=Image.new("RGBA",(64,64),(5,11,23,255))
d=ImageDraw.Draw(icon)
d.rounded_rectangle((3,3,60,60),radius=12,fill=(8,25,48,255),outline=(56,191,255,255),width=3)
d.text((12,22),"V",fill=(100,215,255,255),stroke_width=1,stroke_fill=(10,70,120,255))
icon.save(ROOT/"pack.png")

meta={"pack":{"pack_format":75,"description":"Vapiria SMP • Electric Blue PvP • HT/LT badge glyphs for TAB • Minecraft 1.21.11"}}
(ROOT/"pack.mcmeta").write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding="utf-8")
out=Path("resource-pack/Vapiria-Resource-Pack-1.21.11.zip")
out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
    for f in ROOT.rglob("*"):
        if f.is_file(): z.write(f,f.relative_to(ROOT).as_posix())
print(f"Created {out} ({out.stat().st_size} bytes)")
