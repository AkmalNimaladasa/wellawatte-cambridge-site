import cv2,numpy as np,glob,os
src=sorted(glob.glob(r'C:/Users/Welcome/Downloads/WhatsApp Unknown 2026-12-05 at 10.20.54 AM/*.jpeg'))
m={'C8j8bvuIYV9':(10,(0,292,720,1275)),'C7a9OM4oaQs':(15,(0,292,720,1190)),'C-Xtq6AICH8':(3,(0,350,720,1230)),'C-yE1kTI9tV':(6,(0,336,720,1136)),'DfXr0f9Aq4s':(2,(0,258,720,868)),'science-ad':(14,(0,340,720,1195))}
def usm(im,sigma,amt):
    b=cv2.GaussianBlur(im,(0,0),sigma);return cv2.addWeighted(im,1+amt,b,-amt,0)
for n,(i,(x0,y0,x1,y1)) in m.items():
    im=cv2.imread(src[i])[y0:y1,x0:x1]
    im=cv2.fastNlMeansDenoisingColored(im,None,3,3,5,15)          # tame JPEG/screenshot noise
    im=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC) # stage 1
    im=cv2.bilateralFilter(im,5,18,5)                              # smooth blocky edges, keep contours
    im=cv2.resize(im,None,fx=1.5,fy=1.5,interpolation=cv2.INTER_LANCZOS4) # total 3x
    im=usm(im,1.1,.9); im=usm(im,5,.28)                            # crisp detail + local contrast
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB);l,a,b=cv2.split(lab)
    l=cv2.createCLAHE(clipLimit=1.4,tileGridSize=(6,6)).apply(l)
    a=cv2.convertScaleAbs(a,alpha=1.06,beta=-128*.06);b=cv2.convertScaleAbs(b,alpha=1.04,beta=-128*.04+1)
    im=cv2.cvtColor(cv2.merge([l,a,b]),cv2.COLOR_LAB2BGR)
    cv2.imwrite(f'assets/images/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84]);print(n,im.shape[1],im.shape[0],os.path.getsize(f'assets/images/{n}.webp')//1024,'KB')
# --- export responsive sizes from the 3x masters (masters themselves are not shipped)
for n in m:
    im=cv2.imread(f'assets/images/{n}.webp')
    for w,suffix in ((1600,''),(800,'-800')):
        h=round(im.shape[0]*w/im.shape[1]);o=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
        o=usm(o,.9,.35) if w==800 else o
        cv2.imwrite(f'assets/images/{n}{suffix}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,82])
    print(n,os.path.getsize(f'assets/images/{n}.webp')//1024,'KB /',os.path.getsize(f'assets/images/{n}-800.webp')//1024,'KB')
