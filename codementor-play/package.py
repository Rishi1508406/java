"""Build the portable edition with no web server or network dependencies."""
import base64
import json
import re
from pathlib import Path
base = Path(__file__).resolve().parent
dist = base / "dist"
def read(name):
    return (dist / name).read_text(encoding="utf-8")
def script(source):
    return "<script>" + re.sub("</script", lambda m: r"<\/script", source, flags=re.I) + "\n</script>\n"
html = read("index.html")
html = re.sub(r'<link rel="stylesheet" href="(.*?)">',lambda m:'<style>'+read(m[1])+'</style>',html)
sources = re.findall(r'<script defer src="(.*?)"></script>',html)
html = re.sub(r'<script defer src=".*?"></script>\s*','',html)
handler = re.sub(r" +importScripts\(.*?\);","",read("lab-worker.js"))
handler = handler.replace("fetch('./schema.sql').then(r=>r.text())", json.dumps(read("schema.sql")))
workers = {lang: read(lib)+"\n;\n"+read(lang+"-lab.js")+"\n;\n"+handler
           for lang,lib in (("java","lib/java-parser.js"),("sql","lib/sql-asm.js"))}
code = script("window.cmWorkerSources="+json.dumps(workers)+";")
code += "".join(script(read(s)) for s in sources)
html = html.replace("</body>",code+"</body>")
html = html.replace('href="lib/NOTICES.txt"','download="CodeMentor-Credits.txt" href="data:text/plain;base64,'+base64.b64encode((dist/'lib/NOTICES.txt').read_bytes()).decode()+'"')
(base/'CodeMentor-Play.html').write_text(html,encoding='utf-8')

