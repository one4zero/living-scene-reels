#!/usr/bin/env python3
"""Скачивает шрифты из Google Fonts (все там — SIL OFL / Apache) и пишет src/fonts.gen.ts с вызовами loadFont.

python get_fonts.py <project> --sans Geologica --serif Piazzolla --display Piazzolla --arabic Amiri

Берёт подмножества latin, cyrillic (и arabic у арабского шрифта), все начертания, которые отдаёт Google
(переменный диапазон веса, если он есть; иначе 400 и 700; у антиквы — ещё курсив).
Нужен curl. На Windows за прокси добавьте --ssl-no-revoke через переменную CURL_EXTRA="--ssl-no-revoke".
"""
import argparse, os, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--sans", default="Geologica")
ap.add_argument("--serif", default="Piazzolla")
ap.add_argument("--display", default="")
ap.add_argument("--arabic", default="Amiri")
a = ap.parse_args()

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
EXTRA = os.environ.get("CURL_EXTRA", "").split()
out_dir = os.path.join(a.project, "public", "fonts")
os.makedirs(out_dir, exist_ok=True)


def curl(args, text=True):
    return subprocess.run(["curl", "-sfL", *EXTRA, *args], capture_output=True, text=text)


def css_for(family, italic):
    fam = family.replace(" ", "+")
    tries = [f"{fam}:ital,wght@0,100..900;1,100..900", f"{fam}:ital,wght@0,400;0,700;1,400;1,700"] if italic else []
    tries += [f"{fam}:wght@100..900", f"{fam}:wght@200..800", f"{fam}:wght@300..700", f"{fam}:wght@400;700", fam]
    for t in tries:
        r = curl(["-A", UA, f"https://fonts.googleapis.com/css2?family={t}&display=swap"])
        if r.returncode == 0 and "@font-face" in r.stdout:
            return r.stdout
    raise SystemExit(f"Google Fonts не отдал «{family}» — проверьте название на fonts.google.com")


calls, seen = [], set()
jobs = [(a.sans, False, {"latin", "cyrillic"}), (a.serif, True, {"latin", "cyrillic"}), (a.display, True, {"latin", "cyrillic"}), (a.arabic, False, {"arabic"})]
for family, italic, subsets in jobs:
    if not family or family in seen:
        continue
    seen.add(family)
    css = css_for(family, italic)
    for subset, body in re.findall(r"/\* ([\w-]+) \*/\s*@font-face \{([^}]*)\}", css):
        if subset not in subsets:
            continue
        style = re.search(r"font-style: (\w+)", body).group(1)
        weight = re.search(r"font-weight: ([\d ]+);", body).group(1)
        url = re.search(r"src: url\((https://[^)]+\.woff2)\)", body).group(1)
        name = f"{family.lower().replace(' ', '-')}-{subset}-{style}-{weight.replace(' ', '_')}.woff2"
        dst = os.path.join(out_dir, name)
        if not os.path.exists(dst):
            r = curl(["-o", dst, url], text=False)
            if r.returncode != 0:
                raise SystemExit(f"не скачался {url}")
        calls.append(f'loadFont({{ family: "{family}", url: staticFile("fonts/{name}"), weight: "{weight}", style: "{style}" }});')
        print(f"{family:14} {subset:9} {style:7} {weight:8} → {name}")

gen = os.path.join(a.project, "src", "fonts.gen.ts")
with open(gen, "w", encoding="utf8") as f:
    f.write("// Сгенерировано scripts/get_fonts.py — не править руками.\n")
    f.write('import { staticFile } from "remotion";\nimport { loadFont } from "@remotion/fonts";\n\n')
    f.write("\n".join(calls) + "\n")
print(len(calls), "начертаний →", gen)
