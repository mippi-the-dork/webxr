# Blender 4.3+; run from the repository root.
# blender -b --factory-startup -t 6 --python tools/render-launcher-cover.py -- /tmp/park-cover.png
# Convert the RGBA PNG to WebP (quality 90) for assets/ice-cream-park-cover.webp.
import bpy, math, random, sys
from mathutils import Vector
from pathlib import Path
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
root=Path(__file__).resolve().parents[1]/'ice-cream-park/assets/models'
random.seed(13)
def material(name,hex):
 h=hex.lstrip('#'); srgb=[int(h[i:i+2],16)/255 for i in (0,2,4)]; rgb=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in srgb]
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*rgb,1);m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.78;return m
grass=[material('Grass '+str(i),c) for i,c in enumerate(['#9fbd5b','#aaca69','#a2c262','#b3cd6b'])]
path=[material('Path '+str(i),c) for i,c in enumerate(['#edc182','#e3b578','#f1ce98','#e7bb80'])]
soil=material('Terracotta soil','#a87548');stone=material('Approach','#c6baaa');white=material('Path marks','#ffefcd')
def cube(name,loc,dim,m,bevel=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 mod=o.modifiers.new('Soft edge','BEVEL');mod.width=bevel;mod.segments=2;mod=o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
def import_asset(file,x,z,height=0,angle=0,scale=1):
 old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(root/file));added=set(bpy.data.objects)-old
 parent=bpy.data.objects.new(file,None);bpy.context.collection.objects.link(parent)
 for o in added:
  if not o.parent:o.parent=parent
 parent.location=(x,-z,height);parent.rotation_euler.z=angle;parent.scale=(scale,)*3
 return parent
# The 8x6 starter park, with a display arrangement of actual game carts.
route=[(-3,-2),(-2,-2),(-1,-2),(0,-2),(1,-2),(2,-2),(2,-1),(2,0),(2,1)]
cube('Park foundation',(-.5,.5,-.25),(8.11,6.11,.46),soil,.13)
for x in range(-4,4):
 for z in range(-3,3):
  m=stone if (x,z)==(-4,-2) else random.choice(path if (x,z) in route else grass)
  cube('Tile',(x,-z,-.015),(.98,.98,.18),m,.028)
for i,(x,z) in enumerate(route):
 if i==0 or i==len(route)-1:
  bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.25,depth=.009,location=(x,-z,.082));bpy.context.object.data.materials.append(white)
 else:
  dx,dz=route[i+1][0]-x,route[i+1][1]-z
  # Small inlaid directional chevron.
  v=Vector((dx,-dz,0));perp=Vector((-v.y,v.x,0));p=Vector((x,-z,.083))
  verts=[p-v*.13+perp*.15,p+v*.18,p-v*.13-perp*.15]
  mesh=bpy.data.meshes.new('Arrow');mesh.from_pydata([tuple(a) for a in verts],[],[(0,1,2)]);mesh.materials.append(white);o=bpy.data.objects.new('Arrow',mesh);bpy.context.collection.objects.link(o)
import_asset('props/entrance-arch-1.glb',-3,-2,.075,math.pi/2)
import_asset('props/exit-arch-1.glb',2,1,.075,0)
for file,x,z,angle in [('mango',-2,-1,0),('strawberry',0,-3,0),('blueberry',1,-1,0),('cherry',3,0,0)]:
 import_asset('carts/'+file+'.glb',x,z,.075,angle)
for file,x,z,scale in [('tree',0,0,1),('picnic',-3,1,.9),('flowers',-4,0,1),('flowers',3,-3,1),('shrub',0,2,1),('tallgrass',-2,2,1),('flowers',3,2,1),('shrub',-4,-3,1)]:
 import_asset('props/'+file+'.glb',x,z,.075,0,scale)
for x,z,stack in [(-1,-2,['mango']),(1,-2,['mango','strawberry']),(2,0,['blueberry','mango','cherry'])]:
 import_asset('cones/standard.glb',x,z,.075,0)
 for i,flavor in enumerate(stack):import_asset('cones/scoops/'+flavor+'.glb',x,z,.075+.77+i*.27,0)
# Orthographic miniature with warm studio light.
scene=bpy.context.scene
bpy.ops.object.camera_add(location=(10,-13,13));cam=bpy.context.object;target=Vector((-.5,.5,.35));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=12.7;scene.camera=cam
def area(name,loc,power,size,color):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(Vector((-.5,.5,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('Warm key',(-5,-3,12),1700,8,(1,.88,.72));area('Sky fill',(5,5,8),1350,9,(.75,.86,1));area('Rim',(-6,6,6),500,6,(1,.92,.75))
scene.world.color=(.32,.32,.32);scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=6
scene.render.resolution_x=1440;scene.render.resolution_y=1100;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=str(Path(sys.argv[sys.argv.index('--')+1]).resolve()) if '--' in sys.argv else str(Path(__file__).resolve().parents[1]/'assets/ice-cream-park-cover.png');bpy.ops.render.render(write_still=True)
