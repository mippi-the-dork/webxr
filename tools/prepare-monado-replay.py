"""Convert a local Monado Valve Index ASL zip + official Basalt calibration.

Dependencies: numpy, Pillow, scipy. No downloads performed by this script.
Camera 0 KB4 fisheye -> pinhole luma. Calibrated IMU and aligned IMU ground truth
from the dataset are used, composing T_imu_cam to obtain camera ground truth.
"""
import argparse, csv, io, json, pathlib, zipfile
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial.transform import Rotation, Slerp

p=argparse.ArgumentParser(description=__doc__)
p.add_argument("archive");p.add_argument("calibration");p.add_argument("output")
p.add_argument("--width",type=int,default=480);p.add_argument("--height",type=int,default=360)
p.add_argument("--focal",type=float,default=240)
a=p.parse_args()
out=pathlib.Path(a.output);out.mkdir(parents=True,exist_ok=True)
cal=json.loads(pathlib.Path(a.calibration).read_text())["value0"]
cam=cal["intrinsics"][0];assert cam["camera_type"]=="kb4"
c=cam["intrinsics"];t=cal["T_imu_cam"][0]
camera_to_imu=Rotation.from_quat([t["qx"],t["qy"],t["qz"],t["qw"]])
offset=np.array([t["px"],t["py"],t["pz"]])
w,h=a.width,a.height;fx=fy=a.focal;cx=w/2;cy=h/2
yy,xx=np.indices((h,w),dtype=float);x=(xx-cx)/fx;y=(yy-cy)/fy
r=np.hypot(x,y);theta=np.arctan(r)
dist=theta*(1+c["k1"]*theta**2+c["k2"]*theta**4+c["k3"]*theta**6+c["k4"]*theta**8)
scale=np.divide(dist,r,out=np.ones_like(r),where=r>0)
coords=[c["fy"]*y*scale+c["cy"],c["fx"]*x*scale+c["cx"]]
with zipfile.ZipFile(a.archive) as z:
    prefix=next(n[:-len("cam0/data.csv")] for n in z.namelist() if n.endswith("mav0/cam0/data.csv"))
    def rows(name):
        return list(csv.reader(io.StringIO(z.read(prefix+name).decode())))[1:]
    imu=np.array(rows("imu0/data.csv"),dtype=float);gt=np.array(rows("gt/data.csv"),dtype=float)
    frames=rows("cam0/data.csv")
    origin=min(imu[0,0],float(frames[0][0]),gt[0,0])
    imu[:,0]=(imu[:,0]-origin)/1e9;gt[:,0]=(gt[:,0]-origin)/1e9
    rot=Rotation.from_quat(gt[:,[5,6,7,4]]);slerp=Slerp(gt[:,0],rot)
    samples=[dict(t=row[0],gyro=row[1:4].tolist(),accel=row[4:7].tolist()) for row in imu]
    items=[]
    for i,(ts,file) in enumerate(frames):
        time=(float(ts)-origin)/1e9
        if not imu[0,0]<=time<=imu[-1,0]:continue
        image=np.array(Image.open(io.BytesIO(z.read(prefix+"cam0/data/"+file))).convert("L"))
        if image.shape[::-1]!=tuple(cal["resolution"][0]):raise ValueError("Unexpected camera resolution")
        gray=map_coordinates(image.astype(float),coords,order=1,mode="constant",cval=0).clip(0,255).astype("uint8")
        name=f"frame{i:05}.raw";(out/name).write_bytes(gray.tobytes());item=dict(t=time,file=name)
        if gt[0,0]<=time<=gt[-1,0]:
            r_imu=slerp(time);p_imu=np.array([np.interp(time,gt[:,0],gt[:,j]) for j in range(1,4)])
            item["truth"]=dict(position=(p_imu+r_imu.apply(offset)).tolist(),quaternion=(r_imu*camera_to_imu).as_quat().tolist())
        items.append(item)
manifest=dict(source="Monado SLAM Datasets (Collabora/TUM), CC BY 4.0, "+pathlib.Path(a.archive).name+"; camera 0 rectified to pinhole",width=w,height=h,calibration=dict(fx=fx,fy=fy,cx=cx,cy=cy),cameraFromImu=camera_to_imu.inv().as_quat().tolist(),imu=samples,frames=items)
(out/"recording.json").write_text(json.dumps(manifest))
print(f"Prepared {len(items)} rectified frames, {len(samples)} IMU samples, {sum('truth' in f for f in items)} camera truth poses.")
