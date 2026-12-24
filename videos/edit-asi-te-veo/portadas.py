#!/usr/bin/env python3
"""Saca una imagen de cada uno de los 16 videos que ya hicimos, para que salgan en la pantalla del celular.
uso: python3 portadas.py      (lee los videos y portadas del repo y llena assets/portadas/01.jpg … 16.jpg)"""
import os,subprocess
from PIL import Image
AQUI=os.path.dirname(os.path.abspath(__file__));V=os.path.dirname(AQUI);S=AQUI+'/assets/portadas';os.makedirs(S,exist_ok=True)
# (archivo, en qué parte del video: 0 a 1; None = ya es una imagen)
L=[('riqueza-1/riqueza_1.mp4',.12),('hidrolavadora/edit_lagas33.mp4',.75),('hidrolavadora/edit2_lagas33.mp4',.55),('hidrolavadora/edit3_lagas33.mp4',.55),('anthropic/reel_anthropic.mp4',.8),('maiz/hombres_de_maiz.mp4',.2),('acciones/invertir_en_acciones.mp4',.12),
   ('centavo/miniatura.jpg',None),('hidrolavadora-por-dentro/miniatura.jpg',None),('planta-electrica-por-dentro/miniatura.jpg',None),('reels/todo-lo-que-hemos-hecho/portada.jpg',None),('chicas-goticas-por-dentro/miniatura.jpg',None),('reels/como-nace-un-coco/portada.jpg',None),('reels/por-que-nadie-roba-bancos/portada.jpg',None),('bostezo-por-dentro/miniatura.jpg',None),('edit-chepe-y-lupe/portada.jpg',None)]
W,H=640,1280
for i,(f,k) in enumerate(L,1):
    f=f'{V}/{f}';t=f'{S}/{i:02d}.jpg'
    if k is not None:
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True,check=True).stdout);subprocess.run(['ffmpeg','-v','error','-y','-ss',str(d*k),'-i',f,'-frames:v','1','-q:v','2',t],check=True);f=t
    im=Image.open(f).convert('RGB')
    if 'hidrolavadora/' in L[i-1][0]:im=im.crop((0,round(im.height*.085),im.width,round(im.height*.915)))      # sin las franjas negras de cine
    e=max(W/im.width,H/im.height);im=im.resize((round(im.width*e),round(im.height*e)),Image.LANCZOS);x,y=(im.width-W)//2,(im.height-H)//2;im.crop((x,y,x+W,y+H)).save(t,quality=88)
print('listo',len(L))
