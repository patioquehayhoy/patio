# Mide cada pieza del dibujo claro: caja, relleno, línea y radio de esquina (a 4x).
import sys
from PIL import Image
import numpy as np
from collections import deque
f=sys.argv[1]; S=4
im=Image.open(f).convert("RGBA"); bg=Image.new("RGBA",im.size,(255,255,255,255)); bg.alpha_composite(im); a=np.asarray(bg.convert("RGB")).astype(int)
H,W,_=a.shape
m=(np.abs(a-255).sum(2)>3)
seen=np.zeros((H,W),bool); cajas=[]
for y in range(0,H):
    for x in np.where(m[y]&~seen[y])[0]:
        if seen[y,x]: continue
        q=deque([(y,x)]); seen[y,x]=True; y0=y1=y; x0=x1=x; n=0
        while q:
            cy,cx=q.popleft(); n+=1
            y0=min(y0,cy);y1=max(y1,cy);x0=min(x0,cx);x1=max(x1,cx)
            for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                ny,nx=cy+dy,cx+dx
                if 0<=ny<H and 0<=nx<W and m[ny,nx] and not seen[ny,nx]: seen[ny,nx]=True; q.append((ny,nx))
        if n>1500: cajas.append((x0,y0,x1,y1,n))
for x0,y0,x1,y1,n in cajas:
    w=(x1-x0+1)/S; h=(y1-y0+1)/S
    # relleno = color más común
    sub=a[y0:y1+1,x0:x1+1].reshape(-1,3); vals,c=np.unique(sub,axis=0,return_counts=True); fill=tuple(int(v) for v in vals[c.argmax()])
    # radio: cuánto tarda la primera fila en empezar desde la izquierda (borde superior) y primera columna
    top=np.where(m[y0+1,x0:x1+1])[0]; left=np.where(m[y0:y1+1,x0+1])[0]
    # perfil: distancia del borde izquierdo por fila
    prof=[int(np.where(m[y0+k,x0:x1+1])[0][0]) if m[y0+k,x0:x1+1].any() else -1 for k in range(0,min(60*S,(y1-y0+1)//2))]
    rx=next((k for k,v in enumerate(prof) if v==0),len(prof))/S
    # radio por el punto a 45°: para círculo, distancia diagonal d = r(1-1/√2)
    d=0
    while d<(y1-y0)//2 and not m[y0+d,x0+d]: d+=1
    r45=(d/S)/(1-2**-.5)
    print(f"x{x0/S:6.1f} y{y0/S:6.1f}  {w:6.1f} x {h:5.1f}  relleno {fill}  r(45°)≈{r45:4.1f}  inicio de curva vertical {rx:4.1f}  horiz {top[0]/S:4.1f}")
