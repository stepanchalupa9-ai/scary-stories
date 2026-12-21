import sys, glob, cv2, numpy as np, exr
T=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.exr')):
    a,z=exr.load(f); assert z is not None
    i=(exr.tone(a,float(sys.argv[3]))*255).astype('uint8')[...,::-1].copy(); i=cv2.resize(i,(270,480)); cv2.putText(i,f.split('/')[-1][:-4],(8,20),0,.6,(255,255,255),1); T.append(i)
while len(T)%7: T.append(T[0]*0)
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(T[k:k+7]) for k in range(0,len(T),7)]))
