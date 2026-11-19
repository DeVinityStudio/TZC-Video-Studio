#!/usr/bin/env python3
"""
Alamin kung anong klaseng project ang nasa sources/<name> at paano ito patakbuhin.

  python3 scripts/detect_stack.py <name>        (o buong path)

Hindi nito pinapatakbo ang project. Nagbibigay lang ito ng summary at mga mungkahing command
para mabasa ni Claude at ng user bago mag-auto-demo.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(p: Path, limit=200_000):
    try:
        return p.read_text(encoding="utf-8", errors="ignore")[:limit]
    except Exception:
        return ""


def find(base: Path, pattern: str, depth=3):
    out = []
    for p in base.rglob(pattern):
        rel = p.relative_to(base)
        if len(rel.parts) <= depth and not any(x in rel.parts for x in ("node_modules", "vendor", ".git", "build", "dist")):
            out.append(p)
    return out


def detect(base: Path):
    r = {"path": str(base), "stacks": [], "run": [], "port": None, "needs": [], "notes": [], "entry_points": []}
    pkg = base / "package.json"
    if pkg.exists():
        data = json.loads(read(pkg) or "{}")
        deps = {**data.get("dependencies", {}), **data.get("devDependencies", {})}
        scripts = data.get("scripts", {})
        for name, label, port in [("next", "Next.js", 3000), ("vite", "Vite", 5173), ("react-scripts", "Create React App", 3000),
                                  ("@angular/core", "Angular", 4200), ("nuxt", "Nuxt", 3000), ("express", "Express (Node)", 3000),
                                  ("vue", "Vue", 5173), ("react-native", "React Native (mobile)", None), ("expo", "Expo (mobile)", 8081),
                                  ("electron", "Electron (desktop)", None)]:
            if name in deps:
                r["stacks"].append(label)
                r["port"] = r["port"] or port
        r["run"].append("npm install")
        for s in ("dev", "start", "serve"):
            if s in scripts:
                r["run"].append(f"npm run {s}")
                break
        r["notes"].append(f"package.json scripts: {', '.join(scripts) or 'wala'}")
    if (base / "composer.json").exists():
        c = read(base / "composer.json")
        if "laravel/framework" in c:
            r["stacks"].append("Laravel (PHP)")
            r["run"] += ["composer install", "cp .env.example .env  (kung wala pang .env)", "php artisan key:generate",
                         "php artisan migrate --seed", "php artisan serve"]
            r["port"] = r["port"] or 8000
        else:
            r["stacks"].append("PHP (composer)")
    php_files = find(base, "*.php", 2)
    if php_files and not (base / "composer.json").exists():
        r["stacks"].append("Plain PHP (hal. XAMPP/WAMP)")
        r["run"].append("php -S localhost:8080   (o ilagay sa htdocs ng XAMPP)")
        r["port"] = r["port"] or 8080
        idx = [p for p in php_files if p.name in ("index.php", "login.php")]
        r["entry_points"] += [str(p.relative_to(base)) for p in idx]
    if (base / "manage.py").exists():
        r["stacks"].append("Django (Python)")
        r["run"] += ["pip install -r requirements.txt", "python manage.py migrate", "python manage.py runserver"]
        r["port"] = r["port"] or 8000
    elif (base / "app.py").exists() or (base / "main.py").exists():
        src = read(base / "app.py") + read(base / "main.py")
        if "flask" in src.lower():
            r["stacks"].append("Flask (Python)")
            r["run"] += ["pip install -r requirements.txt", "python app.py"]
            r["port"] = r["port"] or 5000
        elif "fastapi" in src.lower():
            r["stacks"].append("FastAPI (Python)")
            r["run"] += ["pip install -r requirements.txt", "uvicorn main:app --reload"]
            r["port"] = r["port"] or 8000
    if (base / "pubspec.yaml").exists():
        r["stacks"].append("Flutter")
        r["run"] += ["flutter pub get", "flutter run -d chrome   (web build para ma-record ng browser)"]
        r["notes"].append("Flutter: puwedeng i-demo sa browser kung naka-enable ang web support. Kung mobile-only, kailangan ng emulator o screen recording mula sa phone.")
    if find(base, "AndroidManifest.xml", 5) and "Flutter" not in r["stacks"] and not any("React Native" in s for s in r["stacks"]):
        r["stacks"].append("Android (native)")
        r["notes"].append("Native Android: hindi kayang i-record ng browser. Gumamit ng emulator screen recording o phone screen recording.")
    if not r["stacks"] and find(base, "index.html", 2):
        r["stacks"].append("Static HTML/CSS/JS")
        r["run"].append("python -m http.server 8080")
        r["port"] = 8080

    # needs
    env_ex = next((p for p in [base / ".env.example", base / ".env.sample"] if p.exists()), None)
    if env_ex:
        keys = re.findall(r"^([A-Z0-9_]+)=", read(env_ex), re.M)
        r["needs"].append(f".env (mula sa {env_ex.name}): {', '.join(keys[:15])}{'…' if len(keys) > 15 else ''}")
    sql = find(base, "*.sql", 3)
    if sql:
        r["needs"].append("Database import: " + ", ".join(str(p.relative_to(base)) for p in sql[:5]))
    blob = " ".join(read(p, 50_000) for p in [base / "package.json", base / "composer.json", base / ".env.example", base / "requirements.txt"] if p.exists())
    for kw, label in [("mysql", "MySQL / MariaDB"), ("pgsql", "PostgreSQL"), ("postgres", "PostgreSQL"), ("mongodb", "MongoDB"), ("firebase", "Firebase project / config"), ("supabase", "Supabase project")]:
        if kw in blob.lower() and label not in r["needs"]:
            r["needs"].append(label)
    readmes = find(base, "README*", 1)
    if readmes:
        r["notes"].append(f"Basahin: {readmes[0].relative_to(base)}")
    r["needs"].append("Test account (username/password) na puwedeng ipakita sa video. HUWAG gumamit ng totoong personal data.")
    return r


def main():
    if len(sys.argv) < 2:
        sys.exit("Usage: python3 scripts/detect_stack.py <name-in-sources | path>")
    arg = sys.argv[1]
    base = Path(arg) if Path(arg).exists() else ROOT / "sources" / arg
    if not base.exists():
        sys.exit(f"Walang folder: {base}")
    r = detect(base)
    print(json.dumps(r, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
