import zipfile,re,sys,xml.etree.ElementTree as ET
N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
def book(p):
    z=zipfile.ZipFile(p)
    ss=[''.join(t.text or '' for t in si.iter(N+'t')) for si in ET.fromstring(z.read('xl/sharedStrings.xml'))]
    wb=ET.fromstring(z.read('xl/workbook.xml'))
    rels={r.get('Id'):r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out={}
    for s in wb.iter(N+'sheet'):
        t=rels[s.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')].lstrip('/')
        out[s.get('name')]='xl/'+t.removeprefix('xl/')
    def rows(name):
        for r in ET.fromstring(z.read(out[name])).iter(N+'row'):
            d={}
            for c in r.findall(N+'c'):
                v=c.find(N+'v')
                if v is None: continue
                col=re.match('[A-Z]+',c.get('r'))[0]
                d[col]=ss[int(v.text)] if c.get('t')=='s' else v.text
            yield int(r.get('r')),d
    return list(out),rows
