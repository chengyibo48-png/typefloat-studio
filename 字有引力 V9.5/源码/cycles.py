"""Render a product photograph from each editable scene with the built-in Cycles camera."""
from pathlib import Path
import os,bpy,sys,time
# Blender on Windows can keep a legacy cp1252 stdout even when the source
# contains Chinese asset names.  Keep batch renders moving after each frame.
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except AttributeError:
    pass
here=Path(__file__).resolve().parent
root=Path(os.getenv('TF_OUT',here.parent if here.name=='源码' else here.parents[2]/'字有引力 V8'))
args=sys.argv[1:]
if '--' in args:args=args[args.index('--')+1:]
draft='draft' in args
reverse='back' in args
pbr='pbr' in args
def adjust(sc):
    if reverse:
        from mathutils import Vector
        sc.camera=sc.objects['Back']
        for ob in sc.objects:
            if ob.type!='LIGHT':continue
            ob.location.y=-ob.location.y
            ob.rotation_euler=(-Vector(ob.location)).to_track_quat('-Z','Y').to_euler()
    if pbr:
        sc.view_settings.view_transform='Khronos PBR Neutral'
        sc.view_settings.look='None'
        sc.view_settings.exposure=-.675
keys=[v for v in args if v[:2].isdigit()]
files=[f for f in sorted((root/'模型').glob('*.blend')) if not keys or f.name[:3] in keys]
for f in files:
    start=time.time()
    bpy.ops.wm.open_mainfile(filepath=str(f),load_ui=False,use_scripts=False)
    sc=bpy.context.scene
    sc.frame_set(38)
    adjust(sc)
    sc.render.engine='CYCLES'
    sc.cycles.samples=6 if draft else (12 if 'fast' in args else 24)
    sc.cycles.use_adaptive_sampling=True
    sc.cycles.adaptive_threshold=.072
    sc.cycles.adaptive_min_samples=4
    sc.cycles.max_bounces=4
    sc.cycles.diffuse_bounces=2
    sc.cycles.glossy_bounces=3
    sc.cycles.transparent_max_bounces=12
    sc.cycles.use_denoising=True;sc.render.film_transparent=True
    sc.render.threads_mode='FIXED';sc.render.threads=5 if draft else 8
    sc.render.resolution_x=820 if draft else 1728
    sc.render.resolution_y=512 if draft else 1080
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
    folder=here/'test' if draft else root/'展示'/('背面' if reverse else '摄影棚')
    folder.mkdir(parents=True,exist_ok=True)
    sc.render.filepath=str(folder/((('rear' if reverse else 'shot')+('P' if pbr else '')+f.stem[:3]) if draft else f.stem))+'.png'
    bpy.ops.render.render(write_still=True)
    print('RENDER',f.stem,time.time()-start,flush=True)
