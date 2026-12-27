"""Shrinks the horror .glb files: colours to 4 bytes (stored as square roots so dark skin keeps its shades; the game
squares them back), normals and weights to 4 bytes, unused UVs dropped.   Usage: python pack_glb.py FILE..."""
import sys, json, struct, numpy as np
for fn in sys.argv[1:]:
    b = open(fn, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; J = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
    if 'KHR_mesh_quantization' in J.get('extensionsUsed', []): print(fn, 'already packed'); continue
    T = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4', 5120: 'i1'}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
    def get(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = N[a['type']]
        return np.frombuffer(bin_, T[a['componentType']], a['count'] * k, o).reshape(-1, k)
    A, BV, out = [], [], bytearray(); memo = {}
    def put(i, how):
        if (i, how) in memo: return memo[i, how]
        x = get(i); a = {k: v for k, v in J['accessors'][i].items() if k in ('type', 'componentType', 'count', 'min', 'max', 'normalized')}
        if how == 'col':
            f = x.astype('f4'); f = f / 65535 if x.dtype == np.dtype('<u2') else f / 255 if x.dtype == np.uint8 else f; f = np.sqrt(np.clip(f[:, :3], 0, 1)); x = np.concatenate([np.round(f * 255), np.full((len(f), 1), 255)], 1).astype('u1'); a.update(type='VEC4', componentType=5121, normalized=True); a.pop('min', 0); a.pop('max', 0)
        if how == 'nor': x = np.concatenate([np.round(x * 127), np.zeros((len(x), 1))], 1).astype('i1'); a.update(componentType=5120, normalized=True); st = 4
        if how == 'wei':
            w = np.round(x * 255); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1); x = w.astype('u1'); a.update(componentType=5121, normalized=True)
        while len(out) % 4: out.append(0)
        v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': x.nbytes}
        if how == 'nor': v['byteStride'] = 4
        out.extend(x.tobytes()); BV.append(v); a['bufferView'] = len(BV) - 1; A.append(a); memo[i, how] = len(A) - 1; return memo[i, how]
    for m in J['meshes']:
        for p in m['primitives']:
            q = p['attributes']; p['attributes'] = {k: put(v, {'COLOR_0': 'col', 'NORMAL': 'nor', 'WEIGHTS_0': 'wei'}.get(k, '')) for k, v in q.items() if not k.startswith('TEXCOORD') and k != 'COLOR_1'}
            p['indices'] = put(p['indices'], '')
    for s in J.get('skins', []): s['inverseBindMatrices'] = put(s['inverseBindMatrices'], '')
    J['accessors'], J['bufferViews'], J['buffers'] = A, BV, [{'byteLength': len(out)}]
    for k in ('extensionsUsed', 'extensionsRequired'): J[k] = ['KHR_mesh_quantization']
    j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); out += b'\0' * (-len(out) % 4)
    open(fn, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(out)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(out), b'BIN\0') + out); print(fn, len(b) // 1024, '->', (28 + len(j) + len(out)) // 1024, 'KB')
