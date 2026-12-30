#!/usr/bin/env python3
"""Builds /mast3d.bin: solid, beveled letters for the 3D masthead.
Usage: python3 tools/mast3d/build.py <Playfair Display 900 .woff2> [WORD]
Letter outlines: Playfair Display Black, SIL Open Font License 1.1 (OFL-playfair-display.txt).
Needs fonttools, brotli, numpy, shapely. Format: see the loader in /mast3d.js."""
import sys, json, struct, math, numpy as np, shapely
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
SRC=sys.argv[1]; WORD=sys.argv[2] if len(sys.argv)>2 else 'SEATTLE'
DEPTH=.24                       # thickness, in ems
BEV_W,BEV_H=.034,.030           # bevel width across the face and height, in ems
RINGS=6
f=TTFont(SRC); U=f['head'].unitsPerEm; gs=f.getGlyphSet(); cmap=f.getBestCmap()

def flatten(name):
    pen=DecomposingRecordingPen(gs); gs[name].draw(pen); out=[];cur=[];p=None
    for op,a in pen.value:
        if op=='moveTo': cur=[a[0]];p=a[0]
        elif op=='lineTo': cur.append(a[0]);p=a[0]
        elif op=='qCurveTo':
            pts=list(a)
            for i in range(len(pts)-1):
                c=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                cur+=bez([p,c,e]);p=e
        elif op=='curveTo': cur+=bez([p,*a]);p=a[-1]
        elif op in('closePath','endPath'):
            if cur[0]==cur[-1]:cur.pop()
            out.append(np.array(cur,float)/U);cur=[]
    return out
def bez(P):
    P=np.array(P,float)
    ts=np.linspace(0,1,65)[1:]
    if len(P)==3: q=lambda t:(1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2]; d=lambda t:2*(1-t)*(P[1]-P[0])+2*t*(P[2]-P[1])
    else: q=lambda t:(1-t)**3*P[0]+3*t*(1-t)**2*P[1]+3*t*t*(1-t)*P[2]+t**3*P[3]; d=lambda t:3*(1-t)**2*(P[1]-P[0])+6*t*(1-t)*(P[2]-P[1])+3*t*t*(P[3]-P[2])
    out=[];a0=None;last=0
    for t in ts:                # a point every 7 degrees of turn, or every .05 em
        v=d(t);a=math.atan2(v[1],v[0])
        if a0 is None: v0=d(1e-3);a0=math.atan2(v0[1],v0[0])
        da=abs((a-a0+math.pi)%(2*math.pi)-math.pi)
        if da>math.radians(7) or t==1: out.append(tuple(q(t)));a0=a
    return out
def shape(name):
    R=[Polygon(c) for c in flatten(name)]
    # outer contours are clockwise in TrueType
    area=lambda p:np.sum(np.array(p.exterior.coords)[:-1,0]*np.roll(np.array(p.exterior.coords)[:-1,1],-1)-np.roll(np.array(p.exterior.coords)[:-1,0],-1)*np.array(p.exterior.coords)[:-1,1])
    big=max(R,key=lambda p:p.area); s=np.sign(area(big))
    solid=unary_union([p.buffer(0) for p in R if np.sign(area(p))==s]); holes=[p.buffer(0) for p in R if np.sign(area(p))!=s]
    return solid.difference(unary_union(holes)) if holes else solid
def polys(g): return [] if g.is_empty else [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>1e-9]

class Edge:
    """boundary with smooth normals (corners over 28 degrees stay sharp)"""
    def __init__(s,g):
        A=[];B=[];NA=[];NB=[]
        for p in polys(g):
            p=shapely.geometry.polygon.orient(p,1)
            for r in [p.exterior,*p.interiors]:
                c=np.array(r.coords)[:-1]; n=len(c); e=np.roll(c,-1,0)-c; L=np.hypot(*e.T); k=L>1e-7; c=c[k]; n=len(c)
                e=np.roll(c,-1,0)-c; L=np.hypot(*e.T)[:,None]; m=np.c_[e[:,1],-e[:,0]]/L
                pm=np.roll(m,1,0); dot=(m*pm).sum(1); avg=m+pm; avg/=np.maximum(np.hypot(*avg.T)[:,None],1e-9)
                vn_out=np.where((dot>math.cos(math.radians(28)))[:,None],avg,m)      # normal at start of edge i
                vn_in=np.where((dot>math.cos(math.radians(28)))[:,None],avg,pm)      # normal at end of edge i-1
                A.append(c);B.append(np.roll(c,-1,0));NA.append(vn_out);NB.append(np.roll(vn_in,-1,0))
        s.A,s.B,s.NA,s.NB=map(np.vstack,(A,B,NA,NB)); s.D=s.B-s.A; s.L2=(s.D**2).sum(1)
    def normal(s,p,c):
        q=p*.7+c*.3; t=np.clip(((q-s.A)*s.D).sum(1)/s.L2,0,1); d=((s.A+s.D*t[:,None]-q)**2).sum(1); i=d.argmin()
        t=min(1,max(0,((p-s.A[i])@s.D[i])/s.L2[i])); n=s.NA[i]*(1-t)+s.NB[i]*t
        return n/max(1e-9,np.hypot(*n))

def mesh(g):
    E=Edge(g); V={};P=[];N=[];I=[]
    def vert(p,n):
        k=(*(round(float(x)*20000) for x in p),*(round(float(x)*400) for x in n))
        if k not in V: V[k]=len(P);P.append(p);N.append(n)
        return V[k]
    def tri(a,b,c,z,nz):        # nz: normal builder
        A=np.array([a,b,c]);
        u,v=A[1]-A[0],A[2]-A[0]
        if u[0]*v[1]-u[1]*v[0]<0: A=A[[0,2,1]]
        cen=A.mean(0); I.extend(vert((*p,z(p)),nz(p,cen)) for p in A)
    # quarter-round bevel profile, slightly flattened so the facet reads as cut metal
    prof=[]
    for i in range(RINGS+1):
        t=i/RINGS*math.pi/2; prof.append((BEV_W*(1-math.cos(t)),BEV_H*math.sin(t)))
    regs=[g if i==0 else g.buffer(-w,join_style='mitre',mitre_limit=4) for i,(w,h) in enumerate(prof)]
    top=DEPTH/2
    for i in range(RINGS):
        band=regs[i].difference(regs[i+1]) if not regs[i+1].is_empty else regs[i]
        w0,h0=prof[i];w1,h1=prof[i+1]
        def nrm(w):
            c=max(0,min(1,1-w/BEV_W)); s=math.sqrt(max(0,1-c*c)); return c/BEV_W, s/BEV_H
        inner=regs[i+1].boundary if not regs[i+1].is_empty else None
        for poly in polys(band):
            for T in shapely.constrained_delaunay_triangles(poly).geoms:
                a,b,c=np.array(T.exterior.coords)[:3]
                def lvl(p): return inner is not None and inner.distance(Point(p))<1e-5
                def z(p): return top-BEV_H+(h1 if lvl(p) else h0)
                def nz(p,cen):
                    x,y=nrm(w1 if lvl(p) else w0); d=E.normal(p,cen); n=np.array([d[0]*x,d[1]*x,y]); return n/np.linalg.norm(n)
                tri(a,b,c,z,nz)
    for poly in polys(regs[-1]):
        for T in shapely.constrained_delaunay_triangles(poly).geoms:
            a,b,c=np.array(T.exterior.coords)[:3]; tri(a,b,c,lambda p:top,lambda p,c:np.array([0,0,1.]))
    # sides
    zf,zb=top-BEV_H,-top
    for a,b,na,nb in zip(E.A,E.B,E.NA,E.NB):
        q=[vert((*a,zf),(*na,0)),vert((*b,zf),(*nb,0)),vert((*b,zb),(*nb,0)),vert((*a,zb),(*na,0))]
        I.extend([q[0],q[3],q[2],q[0],q[2],q[1]])
    return np.array(P),np.array(N),np.array(I)

hdr={'em':1,'depth':DEPTH,'cap':f['OS/2'].sCapHeight/U,'asc':f['hhea'].ascent/U,'desc':-f['hhea'].descent/U,'g':{}}
vb=b'';ib=b'';nv=0;ni=0
for ch in dict.fromkeys(WORD):
    n=cmap[ord(ch)]; P,N,I=mesh(shape(n)); assert len(P)<65536
    hdr['g'][ch]={'v':[nv,len(P)],'i':[ni,len(I)],'adv':f['hmtx'][n][0]/U}
    q=np.zeros((len(P),6),'<i2'); q[:,:3]=np.round(P*20000); q[:,3:]=np.round(N*32767); vb+=q.tobytes(); ib+=I.astype('<u2').tobytes(); nv+=len(P); ni+=len(I)
    print(ch,len(P),'points',len(I)//3,'triangles')
hdr['nv']=nv;hdr['ni']=ni
h=json.dumps(hdr,separators=(',',':')).encode(); h+=b' '*(-(len(h)+4)%4)
import os; out=os.path.join(os.path.dirname(__file__),'../../mast3d.bin')
open(out,'wb').write(struct.pack('<I',len(h))+h+vb+ib)
import gzip; print(os.path.getsize(out),'bytes,',len(gzip.compress(open(out,'rb').read())),'gzipped')
