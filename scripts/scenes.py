"""Turns the scene sketches in .cache/ into visuals/world.js and visuals/scenes-*.js, then builds visuals.html.

python3 scripts/scenes.py            import, then build
python3 scripts/scenes.py --check    say what would come in, write nothing

Only this script reads .cache/. The page and scripts/visuals.py need the written files and nothing else.
"""
import json, os, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; C = ROOT / ".cache"; V = ROOT / "visuals"
# name, folder of scenes.js, folder whose make.py patches the library, and the ids to keep (None keeps all).
SETS = [("first", C / "round7", C / "round9/keys", ["infinity", "agree", "ground", "moon", "passage", "point", "turning", "span"]),
        ("keys", C / "round9/keys", C / "round9/keys", ["barrel", "press", "spiral", "drop"]),
        ("fresh", C / "round9/fresh", C / "round9/fresh", None)]
OLD = C / "round8/scenes.js"  # Sketches that were not approved. An unchanged copy of one never comes in.
RUN = C / "round8/run.js"

def world(folder):
    """Run make.py as it is, but catch its page instead of writing it, and take the library out of that page."""
    pages, here = [], os.getcwd(); os.chdir(folder)
    try:
        code, n = re.subn(r"open\('worlds\.html','w'\)\.write\(", "PAGES.append(", Path("make.py").read_text())
        assert n == 1, f"{folder}/make.py no longer writes worlds.html in the usual way"
        exec(compile(code, str(folder / "make.py"), "exec"), {"PAGES": pages, "__name__": "make"})
    finally: os.chdir(here)
    m = re.search(r"const WORLD=`(.*?)`\n", pages[0], re.S); assert m, f"no WORLD in {folder}"; return hooks(m[1])

def once(text, a, b):
    assert text.count(a) == 1, (text.count(a), a); return text.replace(a, b)

def hooks(w):
    """Let the page change the hour. With pageHour at 0 every added term is a plain times one, so the evening stays as drawn."""
    w = once(w, "vec2 map(vec3 p);", "uniform float pageHour,pageLines,pageTall;uniform vec3 pageH[6];float pageStars=1.;bool pageSet=false;\nvec2 map(vec3 p);\n"
        "void pageMoment(){if(pageHour<.5||pageSet)return;pageSet=true;pageStars=pageH[5].z>1.?0.:1.9;SA=mix(SA,pageH[0],.85);SB=mix(SB,pageH[1],.85);SC=mix(SC,pageH[2],.85);OA=mix(OA,pageH[0],.7);OB=mix(OB,pageH[1],.7);OC=mix(OC,pageH[2],.6);SAND=mix(SAND,pageH[3],.85);SHADE=mix(SHADE,pageH[4],.85);}")
    w = once(w, "vec3 ray(vec2 P){", "vec3 ray(vec2 P){pageMoment();")
    w = once(w, "vec3 scene(vec2 P){", "vec3 scene(vec2 P){pageMoment();")
    return once(w, ",.34)*smoothstep(.16", ",.34*pageStars*(1.-pageTall*smoothstep(.40,.58,rd.y)))*smoothstep(.16")

def lines(src):
    """White lines drawn inside a scene follow the Lines control too."""
    out, i = "", 0
    for m in re.finditer(r"mix\(\w+,vec3\(1\.,\.9\d*,\.9\d*\),", src):
        if m.start() < i: continue
        j, depth = m.end(), 1
        while depth: depth += {"(": 1, ")": -1}.get(src[j], 0); j += 1
        out += src[i:m.end()] + "min(1.,pageLines*(" + src[m.end():j - 1] + ")))"; i = j
    return out + src[i:]

def read(path):
    """Ask node for the ids, names and shader text, so nothing is guessed from the source."""
    js = "const s=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(new Function(s+';return{list:LIST,scenes:SCENES,forms:Object.keys(FORMS)}')()))"
    r = subprocess.run(["node", "-e", js, str(path)], capture_output=True, text=True)
    if r.returncode: sys.exit(f"{path} does not run:\n{r.stderr[:1500]}")
    return json.loads(r.stdout)

def main():
    old, worlds, files, taken = read(OLD)["scenes"], [], {}, {}
    for name, folder, lib, keep in SETS:
        path = folder / "scenes.js"; d = read(path); ids = []
        for row in d["list"]:
            id = row[0]
            if keep is not None and id not in keep: continue
            if keep is None and old.get(id) == d["scenes"].get(id): print(f"  {name}: left out {id}, an old round 8 sketch"); continue
            if id in taken: sys.exit(f"{name}: the id {id} is already used by {taken[id]}. Rename one of them.")
            if id not in d["scenes"] or id not in d["forms"]: sys.exit(f"{name}: {id} is in LIST but has no scene or form")
            taken[id] = name; ids.append(id)
        for id in set(keep or []) - set(ids): print(f"  {name}: {id} is missing from {path}")
        w = world(lib)
        if w not in worlds: worlds.append(w)
        run = folder / "run.js"
        if "round9" in str(folder) and run.exists() and run.read_text() != RUN.read_text(): print(f"  note: {run} differs from round 8. The page draws with the round 8 lines and visuals/stage.js")
        print(f"{name}: {len(ids)} scenes: {', '.join(ids)}")
        files[f"scenes-{name}.js"] = f"// Written by scripts/scenes.py. Change the sketch, not this file.\nSETS.push((()=>{{\n{lines(path.read_text())}\nreturn{{world:{worlds.index(w)},keep:{json.dumps(ids)},SCENES,FORMS,LIST}}}})())\n"
    run = RUN.read_text(); draw = run[run.index("const sub="):run.index("function draw(e,t)")]
    files["world.js"] = "// Written by scripts/scenes.py. The shared library for scenes, and how white lines are drawn over them.\nconst SETS=[],WORLDS=[" + ",\n".join(f"`{w}`" for w in worlds) + "]\n" + draw
    print(f"{len(taken)} scenes, {len(worlds)} version{'s' if len(worlds) > 1 else ''} of the library")
    if "--check" in sys.argv: return
    for f in V.glob("scenes-*.js"):
        if f.name not in files: f.unlink()
    for n, text in files.items(): (V / n).write_text(text)
    subprocess.run([sys.executable, str(ROOT / "scripts/visuals.py")], check=True)
if __name__ == "__main__": main()
