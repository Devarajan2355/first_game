#!/usr/bin/env python3
"""
Shadow Agent v2 upgrade - applies the small edits to EXISTING files.
Run it once from the repo root (the folder that contains index.html):

    python3 apply_upgrade.py

The new files (js/core2.js, skills.js, ai2.js, gfx.js, lang2.js) must already be copied into js/.
Every edit checks that its anchor text exists exactly once, skips edits that are already applied,
and writes a .bak copy of each file the first time it changes it. Nothing else is touched.
"""
import os, sys

PATCHES = {
"index.html": [
 ('<script src="js/view3d.js"></script>',
  '<script src="js/view3d.js"></script>\n<script src="js/core2.js"></script>\n<script src="js/skills.js"></script>\n<script src="js/ai2.js"></script>\n<script src="js/gfx.js"></script>\n<script src="js/lang2.js"></script>'),
],
"js/view3d.js": [
 # shadows: guards/props cast, walls + floor receive
 ("const m=new THREE.Mesh(geo,tm(c));m.position.set(x,y,z);",
  "const m=new THREE.Mesh(geo,tm(c));m.castShadow=true;m.position.set(x,y,z);"),
 ("const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2,hg,2),tm(col),cnt[v]);let n=0;",
  "const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2,hg,2),tm(col),cnt[v]);im.castShadow=im.receiveShadow=true;let n=0;"),
 ("f.rotation.x=-PI/2;f.position.set(W,0,H);root.add(f);",
  "f.rotation.x=-PI/2;f.position.set(W,0,H);f.receiveShadow=true;root.add(f);"),
 # new hair styles: bun + long
 ("L.t=(o.style==='short'?[]:o.style==='pony'?[0]:[-1,1]).map(sx=>{",
  "if(o.style==='bun')part(new THREE.SphereGeometry(.11,10,8),o.hr,0,1.0,.1,U);\n  L.t=(o.style==='short'||o.style==='bun'?[]:o.style==='pony'||o.style==='long'?[0]:[-1,1]).map(sx=>{"),
 ("ln=sx?.5:.7;",
  "ln=sx?.5:(o.style==='long'?1.05:.7);"),
 # gear on special guards
 ("Object.assign(m.userData,{sec,ex,q,bs:e.boss?1.3:1});return m;",
  "Object.assign(m.userData,{sec,ex,q,bs:e.boss?1.3:1});try{if(window.SA3D.decor)window.SA3D.decor(m,e)}catch(_){}return m;"),
 # effects hook right before drawing
 ("R3.render(S3,cam3);",
  "try{if(window.SA3D.hook)window.SA3D.hook(dt)}catch(err){console.error('3D effects off',err);window.SA3D.hook=null}\n  R3.render(S3,cam3);"),
 # expose internals to gfx.js
 ("window.SA3D={human,anim};",
  "window.SA3D={human,anim,R3,S3,cam3,root,torch,pl,tm,bas,K};"),
],
"js/anime.js": [
 ("for(const sd of sty==='short'?[]:sty==='pony'?[0]:[-1,1]){",
  "if(sty==='bun'){ctx.fillStyle=hair;ctx.beginPath();ctx.arc(-9,0,4.6,0,TAU);ctx.fill();ol(1.4)}\n  for(const sd of sty==='short'||sty==='bun'?[]:sty==='pony'||sty==='long'?[0]:[-1,1]){"),
 ("L=(sd?13:18)+5*k",
  "L=(sd?13:(sty==='long'?27:18))+5*k"),
],
"js/skins.js": [
 ("look:{jk:'#20c4c4',hr:'#55e0c0',eye:'#c46bff',ac:'#ffffff',style:'pony'}}",
  "look:{jk:'#20c4c4',hr:'#55e0c0',eye:'#c46bff',ac:'#ffffff',style:'pony'}},\n"
  " {id:'sora',name:'Sora',  cost:1200,perk:'Phantom: dash recharges 30% faster',  look:{jk:'#2b2f3a',hr:'#c9d2e8',eye:'#ff4d5e',ac:'#c46bff',style:'long'}},\n"
  " {id:'jett',name:'Jett',  cost:1400,perk:'Gunner: +15% damage, +10 ammo',       look:{jk:'#f59e0b',hr:'#3b2530',eye:'#35d4ff',ac:'#ff5a4d',style:'short'}},\n"
  " {id:'echo',name:'Echo',  cost:1600,perk:'Illusionist: decoys last 3s longer, +1 smoke',look:{jk:'#7c5cff',hr:'#ffd23c',eye:'#7dff7d',ac:'#4dd2ff',style:'bun'}},\n"
  " {id:'aegis',name:'Aegis',cost:1800,perk:'Guardian: +15 max health, dash keeps you safe longer',look:{jk:'#c9a227',hr:'#a0522d',eye:'#ffffff',ac:'#4dffb8',style:'long'}}"),
 ("const STYLES=[['twin','Twin tails'],['pony','Ponytail'],['short','Short']];",
  "const STYLES=[['twin','Twin tails'],['pony','Ponytail'],['short','Short'],['bun','Bun'],['long','Long']];"),
 ("const r=el('div','display:flex;gap:6px;margin-top:6px',undefined,col);",
  "const r=el('div','display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;justify-content:center',undefined,col);"),
 ("else if(id==='nova'){maxHp+=25;hp+=25}",
  "else if(id==='nova'){maxHp+=25;hp+=25}\n  else if(window.SA&&SA.perk)SA.perk(id);"),
],
"js/lang.js": [
 ("window.L10N={tr,set:setLang,get:()=>L};",
  "window.L10N={tr,set:setLang,get:()=>L,add:rows=>{for(const r of rows){D.ta[r[0]]=r[1];D.hi[r[0]]=r[2]}build();refresh()}};"),
],
}

def main():
    if not os.path.exists("index.html"):
        sys.exit("Run this from the repo root (the folder with index.html).")
    for need in ("core2","skills","ai2","gfx","lang2"):
        if not os.path.exists("js/%s.js" % need):
            sys.exit("Missing js/%s.js - copy the new files into js/ first." % need)
    bad = 0
    for path, edits in PATCHES.items():
        if not os.path.exists(path):
            print("!! %s not found - skipped" % path); bad += 1; continue
        src = open(path, encoding="utf-8").read(); out = src; changed = False
        for old, new in edits:
            if new in out:
                print("   %-14s already applied: %s" % (path, old[:48].replace("\n"," ")))
            elif out.count(old) == 1:
                out = out.replace(old, new); changed = True
                print("ok %-14s %s" % (path, old[:48].replace("\n"," ")))
            else:
                bad += 1
                print("!! %-14s anchor found %d times (expected 1): %s" % (path, out.count(old), old[:60].replace("\n"," ")))
        if changed:
            if not os.path.exists(path + ".bak"):
                open(path + ".bak", "w", encoding="utf-8").write(src)
            open(path, "w", encoding="utf-8").write(out)
    print("\nDone." if not bad else "\nFinished with %d problem(s) - the game still runs, but those features are off." % bad)

if __name__ == "__main__":
    main()
