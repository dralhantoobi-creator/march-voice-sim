"""Bake Quaternius (CC0) modular characters into a compact binary for visual.js.

Output frame = the simulator's casualty frame: supine, head toward +z, face toward +y,
patient's left at +x (a mirror of the standing model, so triangle winding is flipped).
Per vertex: int16 position (mm), int8 normal, two segment ids + weight of the first.
Segments: 0 torso 1 head 2 uarmL 3 farmL 4 uarmR 5 farmR 6 thighL 7 shinL 8 thighR 9 shinR
"""
import json, struct, sys
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def load(path):
    d = open(path, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n])
    o = 20 + n
    bl = struct.unpack('<I', d[o:o + 4])[0]
    b = d[o + 8:o + 8 + bl]
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
        dt = CT[a['componentType']]; nc = NC[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = bv.get('byteStride', 0)
        isz = np.dtype(dt).itemsize * nc
        if stride and stride != isz:
            raw = np.frombuffer(b, np.uint8, count=stride * a['count'], offset=off).reshape(a['count'], stride)[:, :isz]
            arr = np.frombuffer(raw.tobytes(), dt).reshape(a['count'], nc)
        else:
            arr = np.frombuffer(b, dt, count=a['count'] * nc, offset=off).reshape(a['count'], nc)
        if a.get('normalized'):
            arr = arr.astype(np.float32) / np.iinfo(dt).max
        return arr.astype(np.float32) if dt == np.float32 else arr
    return j, acc

def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])

def local(n):
    if 'matrix' in n:
        return np.array(n['matrix']).reshape(4, 4).T
    m = np.eye(4)
    r = qmat(n.get('rotation', [0, 0, 0, 1])) * np.array(n.get('scale', [1, 1, 1]))
    m[:3, :3] = r; m[:3, 3] = n.get('translation', [0, 0, 0])
    return m

def worlds(j):
    W = [None] * len(j['nodes'])
    par = {}
    for i, n in enumerate(j['nodes']):
        for c in n.get('children', []):
            par[c] = i
    def w(i):
        if W[i] is None:
            W[i] = (w(par[i]) if i in par else np.eye(4)) @ local(j['nodes'][i])
        return W[i]
    for i in range(len(W)):
        w(i)
    return W

def seg_of(name):
    s = name.split('.')[-1] if '.' in name else ''
    base = name.split('.')[0]
    if base == 'Head' or base == 'Head_end': return 1
    if base == 'UpperArm': return 2 if s == 'L' else 4
    if base in ('LowerArm', 'Hand') or base.startswith(('Index', 'Middle', 'Ring', 'Pinky', 'Thumb')):
        return 3 if s == 'L' else 5
    if base == 'UpperLeg': return 6 if s == 'L' else 8
    if base in ('LowerLeg', 'Foot', 'Toes', 'Foot_end', 'Toes_end'): return 7 if s == 'L' else 9
    return 0

FRAME = np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], float)   # (x,y,z) -> (x,z,y): stand -> supine, mirrored

def bake(path, meshes, glove=False):
    j, acc = load(path)
    W = worlds(j)
    out = []
    jpos = {}
    for ni, n in enumerate(j['nodes']):
        if 'mesh' not in n or j['meshes'][n['mesh']]['name'] not in meshes:
            continue
        sk = j['skins'][n['skin']]
        ibm = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
        J = sk['joints']
        Mj = np.array([W[J[k]] @ ibm[k] for k in range(len(J))])
        segmap = np.array([seg_of(j['nodes'][J[k]].get('name', '')) for k in range(len(J))])
        for k in range(len(J)):
            jpos[j['nodes'][J[k]]['name']] = W[J[k]][:3, 3]
        for p in j['meshes'][n['mesh']]['primitives']:
            P = acc(p['attributes']['POSITION']); N = acc(p['attributes']['NORMAL'])
            JI = acc(p['attributes']['JOINTS_0']).astype(int); WI = acc(p['attributes']['WEIGHTS_0']).astype(float)
            WI = WI / np.maximum(WI.sum(1, keepdims=True), 1e-9)
            Ph = np.c_[P, np.ones(len(P))]
            M = np.einsum('vk,vkij->vij', WI, Mj[JI])
            pw = np.einsum('vij,vj->vi', M, Ph)[:, :3]
            nw = np.einsum('vij,vj->vi', M[:, :3, :3], N)
            nw /= np.linalg.norm(nw, axis=1, keepdims=True) + 1e-9
            sw = np.zeros((len(P), 10))
            for c in range(4):
                np.add.at(sw, (np.arange(len(P)), segmap[JI[:, c]]), WI[:, c])
            o = np.argsort(-sw, 1)
            s0, s1 = o[:, 0], o[:, 1]
            w0 = sw[np.arange(len(P)), s0]; w1 = sw[np.arange(len(P)), s1]
            w0 = w0 / np.maximum(w0 + w1, 1e-9)
            s1 = np.where(w0 > .999, s0, s1)
            idx = acc(p['indices']).ravel().astype(int).reshape(-1, 3)[:, [0, 2, 1]]
            mat = j['materials'][p['material']]['name']
            base = dict(pos=pw @ FRAME.T, nrm=nw @ FRAME.T, s0=s0, s1=s1, w0=w0)
            if glove and mat == 'Skin':   # bare fingertips -> glove colour
                dj = JI[np.arange(len(P)), np.argmax(WI, 1)]
                hand = np.array([j['nodes'][J[k]]['name'].split('.')[0] in ('Hand', 'Index1', 'Index2', 'Index3', 'Index4', 'Middle1', 'Middle2', 'Middle3', 'Middle4', 'Ring1', 'Ring2', 'Ring3', 'Ring4', 'Pinky1', 'Pinky2', 'Pinky3', 'Pinky4', 'Thumb1', 'Thumb2', 'Thumb3') for k in range(len(J))])[dj]
                tg = hand[idx].sum(1) >= 2
                out.append(dict(base, mat='Glove', idx=idx[tg].ravel())); out.append(dict(base, mat=mat, idx=idx[~tg].ravel()))
            else:
                out.append(dict(base, mat=mat, idx=idx.ravel()))
    jp = {k: (v @ FRAME.T).tolist() for k, v in jpos.items()}
    return out, jp

def pack(prims, joints):
    # merge primitives sharing a material
    mats = []
    for p in prims:
        if p['mat'] not in mats: mats.append(p['mat'])
    pos, nrm, s0, s1, w0, groups, idx = [], [], [], [], [], [], []
    base = 0; istart = 0
    for m in mats:
        cnt = 0
        for p in prims:
            if p['mat'] != m: continue
            pos.append(p['pos']); nrm.append(p['nrm']); s0.append(p['s0']); s1.append(p['s1']); w0.append(p['w0'])
            idx.append(p['idx'] + base); base += len(p['pos']); cnt += len(p['idx'])
        groups.append([m, istart, cnt]); istart += cnt
    pos = np.concatenate(pos); nrm = np.concatenate(nrm)
    s0 = np.concatenate(s0); s1 = np.concatenate(s1); w0 = np.concatenate(w0); idx = np.concatenate(idx)
    assert base < 65536
    return dict(groups=groups, joints=joints, v=len(pos), i=len(idx)), [
        np.round(pos * 1000).astype('<i2').tobytes(),
        np.round(nrm * 127).astype('i1').tobytes(),
        (s0 | (s1 << 4)).astype('u1').tobytes(),
        np.round(w0 * 255).astype('u1').tobytes(),
        idx.astype('<u2').tobytes()]

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    swat, jS = bake(f'{src}/modular_men_Swat.glb', ['Swat_Body', 'Swat_Legs', 'Swat_Feet'], glove=True)
    head, _ = bake(f'{src}/men_Casual.glb', ['Casual_Head'])
    civ, jC = bake(f'{src}/men_Casual.glb', ['Casual_Body', 'Casual_Legs', 'Casual_Feet', 'Casual_Head'])
    keep = lambda jp: {k: jp[k] for k in jp if k.split('.')[0] in ('Hips', 'Neck', 'Head', 'Chest', 'UpperArm', 'LowerArm', 'Hand', 'UpperLeg', 'LowerLeg', 'Foot', 'Shoulder')}
    hdr = {}; blobs = []
    for name, prims, jp in (('mil', swat + head, jS), ('civ', civ, jC)):
        h, b = pack(prims, keep(jp)); hdr[name] = h; blobs += b
    hj = json.dumps(hdr, separators=(',', ':')).encode()
    hj += b' ' * ((4 - len(hj) % 4) % 4)
    data = b''.join(blobs)
    open(dst, 'wb').write(b'MH01' + struct.pack('<I', len(hj)) + hj + data)
    print(dst, len(hj), len(data), {k: (v['v'], v['i'] // 3, [g[0] for g in v['groups']]) for k, v in hdr.items()})
    print(json.dumps({k: [round(x, 3) for x in v] for k, v in hdr['mil']['joints'].items() if '.R' not in k}, indent=0))
