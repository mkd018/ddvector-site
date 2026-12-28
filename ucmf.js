// Renkli 3MF: her renge bir filament numarası (parçalardaki ilk görülme sırasıyla)
function uret3MF(grup) {
    grup.updateMatrixWorld(true);
    const kutu = new THREE.Box3().setFromObject(grup), orta = kutu.getCenter(new THREE.Vector3());
    const nesneler = [], ayar = [], bilesen = [], renkler = [], v = new THREE.Vector3();
    grup.traverse(m => {
        if (!m.isMesh) return;
        const renk = m.material.color.getHex();
        if (!renkler.includes(renk)) renkler.push(renk);
        const p = m.geometry.attributes.position, ix = m.geometry.index, ters = m.matrixWorld.determinant() < 0;
        const harita = new Map(), nokta = [], ucgen = [];
        const al = i => {
            v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld);
            const k = `x="${(v.x - orta.x).toFixed(3)}" y="${(v.y - orta.y).toFixed(3)}" z="${(v.z - kutu.min.z).toFixed(3)}"`;
            if (!harita.has(k)) { harita.set(k, nokta.length); nokta.push(`<vertex ${k}/>`); }
            return harita.get(k);
        };
        for (let i = 0; i < (ix ? ix.count : p.count); i += 3) {
            const a = al(i); let b = al(i + 1), c = al(i + 2);
            if (ters) [b, c] = [c, b];   // aynalanmış parçada yüzler ters döner
            if (a !== b && b !== c && a !== c) ucgen.push(`<triangle v1="${a}" v2="${b}" v3="${c}"/>`);
        }
        if (!ucgen.length) return;
        const id = nesneler.length + 1;
        nesneler.push(`<object id="${id}" type="model"><mesh><vertices>${nokta.join('')}</vertices><triangles>${ucgen.join('')}</triangles></mesh></object>`);
        bilesen.push(`<component objectid="${id}"/>`);
        ayar.push(`<part id="${id}" subtype="normal_part"><metadata key="name" value="parca_${id}"/><metadata key="extruder" value="${renkler.indexOf(renk) + 1}"/></part>`);
    });
        const ana = nesneler.length + 1, bas = '<?xml version="1.0" encoding="UTF-8"?>';
        return zipYap({
            '[Content_Types].xml': bas + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>',
            '_rels/.rels': bas + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="r0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
            '3D/3dmodel.model': bas + `<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">BambuStudio-01.09.00.00</metadata><resources>${nesneler.join('')}<object id="${ana}" type="model"><components>${bilesen.join('')}</components></object></resources><build><item objectid="${ana}" transform="1 0 0 0 1 0 0 0 1 130 130 0"/></build></model>`,
            'Metadata/model_settings.config': bas + `<config><object id="${ana}"><metadata key="name" value="anahtarlik"/><metadata key="extruder" value="1"/>${ayar.join('')}</object></config>`
        });
    }

    // sıkıştırmasız ZIP (ek kütüphane gerekmez)
    function zipYap(dosyalar) {
        const T = new TextEncoder(), parca = [], dizin = [];
        const crc = d => { let c = -1; for (let i = 0; i < d.length; i++) { c ^= d[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return (c ^ -1) >>> 0; };
        const baslik = (boy, alan) => { const b = new DataView(new ArrayBuffer(boy)); alan.forEach(([o, n, d]) => n === 2 ? b.setUint16(o, d, true) : b.setUint32(o, d, true)); return new Uint8Array(b.buffer); };
        let konum = 0;
        for (const ad in dosyalar) {
            const n = T.encode(ad), d = T.encode(dosyalar[ad]), c = crc(d);
            const yerel = baslik(30, [[0,4,0x04034b50],[4,2,20],[12,2,33],[14,4,c],[18,4,d.length],[22,4,d.length],[26,2,n.length]]);
            dizin.push(baslik(46, [[0,4,0x02014b50],[4,2,20],[6,2,20],[14,2,33],[16,4,c],[20,4,d.length],[24,4,d.length],[28,2,n.length],[42,4,konum]]), n);
            parca.push(yerel, n, d); konum += 30 + n.length + d.length;
        }
        const boy = dizin.reduce((a, x) => a + x.length, 0), say = dizin.length / 2;
        return new Blob([...parca, ...dizin, baslik(22, [[0,4,0x06054b50],[8,2,say],[10,2,say],[12,4,boy],[16,4,konum]])], { type: 'model/3mf' });
    }

function indir3MF(grup, ad) {
    if (!grup) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(uret3MF(grup));
    link.download = ad.replace(/[^a-zA-Z0-9]/g, '_') + '_anahtarlik.3mf';
    link.click();
}
