"""Infeed details and the mechanical differences between lead printing and cyanotype."""
from craft import *

def leader(x,y):
    # Real through-holes in a single sheet. Triangulate both faces with
    # opposing winding for the eleven inside loops and a short burnished lip.
    outlines=[rectangle(x-.168,0,.69,1.577,.027,4)]
    for j in range(-5,6):
        outlines.append(rectangle(x-.372,.135*j,.067,.086,.018,3)[::-1])
    top=[];bottom=[]
    for i,c in enumerate(outlines):
        a,off=outward(c)
        levels=[];normals=[]
        for dy,u,w in [(-.011,.003,-1),(-.008,0,0),(.008,0,0),(.011,.003,1)]:
            q=c-off*u
            levels.append(np.column_stack((q[:,0],np.full(len(q),y+dy),-q[:,1])))
            normals.append(np.column_stack((a[:,0]*(1-abs(w)),np.full(len(q),w),-a[:,1]*(1-abs(w)))))
        put('Leader / cut wall','paperShadow',levels,grid(4,len(c)),normals)
        bottom.extend(levels[0]);top.extend(levels[-1])
    p=np.ascontiguousarray(np.array(top)[:,[0,2]]*[1,-1])
    stops=np.cumsum(list(map(len,outlines)),dtype=np.uint32)
    f=triangulate_float64(p,stops).reshape((-1,3)).astype(int)
    for side,points in ((1,top),(-1,bottom)):
        put('News / leader','paper',points,f[:,::side].tolist(),np.tile([0,side,0],(len(p),1)))

def make():
    x=-5.522;y=.667
    # Upper and lower rubber return rollers. Real clearance between the rims,
    # even when the printing block is lowered. Body colour stays outside.
    with rig('LowerRoll',x-.147,y-.092,0):
        disk('Impression cylinder',x-.147,y-.092,0,.074,1.757,'platen',.014,'z',34)
        for j in range(8):
            ring('Impression / knurl',x-.147,y-.092,(j-3.5)*.212,.073,.007,'alloy',N=24,V=6)
    for s in (1,-1):
        # Visible mounting screws and steel return strip just inside each cheek.
        disk('Feed / axle',x-.112,y,1.108*s,.109,.037,'steel',.012,N=26)
        disk('Feed / journal',x-.112,y,1.133*s,.073,.022,'platen',.007,N=22)
        box('Feed / keyway',x-.112,y,1.146*s,.099,.017,.013,.007,'steel',.004,.301,N=2,S=1)
        box('Feed / rail',x+.238,y+.079,s*1.117,.487,.022,.015,.008,'lipSteel',.004,N=2,S=1)
    with skin(0):
        with rig('PaperTongue',x-.237,y,0):
            # The leader briefly leaves the slit, printed side facing up.
            leader(x,y)
            for j in range(3):
                for s in (1,-1):box('Ink column',x-.313+j*.047,y+.012,s*.353,.024,.008,.48-j*.092,.004,'pulpInk',.002,N=1,S=1)
            for n,m in enumerate(('accent','detail','pulpInk')):
                box('News / process mark',x-.454,y+.012,-.666+.107*n,.041,.006,.08,.004,m,.002,N=1,S=1)
            box('News / rule',x-.451,y+.012,.17,.014,.005,1.039,.004,'pulpInk',.002,N=1,S=1)
        for j in range(16):
            X=x-.276;Z=(j-7.5)*.097
            box('Residual / dry patch',X,y-.173-.012*cos(.9*j),Z,.015,.029,.033+.023*sin(j*.73),.007,'pulpInk',.004,N=1,S=1)
        # Open stepped wells with a separate key cap. Rim is darker than top.
        for X,Y,n in [(-3.071,2.092,1),(-1.157,1.931,2)]:
            box('Key / dust stop',X,1.796,0,1.531,.106,.921,.047,'platen',.024,N=4)
            with rig('Key'+str(n)):
                box('Key / skirt',X,Y-.117,0,1.443,.102,1.042,.041,'keyRed' if n==1 else 'keyHoney',.025,N=3,rot=.019*n)
                for a in [1,-1]:
                    box('Key / edge',X,Y-.047,a*.541,1.341,.027,.024,.011,'boardInk',.006,.019*n,N=2,S=1)
                    for j in range(3):
                        box('Key / contact',X+(j-1)*.099,Y-.211,a*.382,.048,.133,.034,.017,'dark',.009,N=2,S=1)
            with rig('ReturnSpring'+str(n),X,1.691,.439):
                pts=[]
                for t in np.linspace(0,6*pi,41):
                    pts.append((X-.512+.068*cos(t),1.738+.0143*t,.452+.065*sin(t)))
                pipe('Key / return',pts,.013,'steel',6)
        x,y=3.49,-1.516
        with swing(x,y,0,.177):
            for j in (0,1):
                box('Stub / stacked sheet',x+.015+j*.012,y+.168-j*.039,.724-j*.026,.873,.412,.025,.013,'paperShadow',.006,N=2)
            with rig('IntakeClip',x-.073,y+.422,.779):
                box('Clip / folded lip',x,y+.411,.808,1.091,.062,.065,.027,'lipSteel',.012,N=3)
                for s in (-1,1):pin(x+s*.448,y+.409,.847,.032,'steel')
        # Mechanical score ring above spool. The dark broken arc is dried ink,
        # not a painted yellow border.
        x,y=3.177,1.508
        with rig('Spool'):
            for j in range(24):
                a=j*tau/24
                if j%5==2:continue
                arc('Ribbon / fibres',x,y,1.167,.844,.013,a,a+.174,'pulpInk',6)
            for j in range(6):
                a=tau*(j+.5)/6
                for i in range(3):
                    pin(x+.669*cos(a+.056*i),y+.669*sin(a+.056*i),1.119,.014,'boardInk')
        box('Press / legend',-.842,1.51,.893,1.21,.157,.046,.029,'paper',.014)
        label('D A I L Y',-.842,1.516,.92,.881,.083,'pulpInk')
    with skin(1):
        x=4.986;y=1.285
        with rig('Vernier',x,y,.958):
            with swing(x,y,0,.104):
                box('Vernier / tongue',x+.117,y,.925,.072,.551,.068,.024,'graphite',.013,N=2)
                box('Vernier / backing',x+.192,y,.957,.205,.68,.057,.022,'dark',.015,N=3)
                box('Vernier / slide',x+.184,y,1.004,.194,.629,.055,.023,'steel',.017,N=3)
                for j in range(-4,5):
                    box('Vernier / fine division',x+.148,y+j*.064,1.035,.094 if j%2 else .127,.014,.011,.005,'inkBlue',.004,N=1,S=1)
                frame('Vernier / cradle',rectangle(x-.082,y,.392,.341,.046,3),.972,.063,.029,'accent',.007)
                box('Vernier / glass',x-.082,y,.981,.348,.298,.034,.024,'lens',.011)
                box('Vernier / hairline',x-.082,y,.955,.357,.018,.009,.005,'accent',.003,N=2,S=1)
                pin(x+.255,y+.221,1.041,.042,'gold')
        for j in range(12):
            X=2.321+.183*j
            box('Caliper / register',X,2.865+.015*(X-2),.805,.026,.116 if j%3==0 else .068,.022,.009,'paper',.006,N=1,S=1)
        x,y=3.177,1.508
        with rig('Spool'):
            for j in range(28):
                t=tau*j/28
                box('Proof / turn register',x+.942*cos(t),y+.942*sin(t),1.249,.097 if j%2 else .049,.025,.043,.009,'detail',.007,t,N=1,S=1)
        with rig('Pen'):
            for j in range(5):ring('Pencil / ridges',5.556,2.026+j*.056,.786,.15,.013,'rim','y',24,6)
        x=3.49;y=-1.516
        with swing(x,y,0,.177):
            for s in (-1,1):
                frame('Caliper / compression',rectangle(x+s*.461,y-.272,.12,1.091,.051,4),.735,.084,.021,'graphite',.008)
                box('Caliper / cork stop',x+s*.461,y-.272,.756,.074,1.043,.084,.031,'cork',.018,N=3)
                box('Caliper / ruler',x+s*.538,y-.275,.735,.015,1.056,.023,.007,'inkBlue',.006,N=2)
            for j in range(7):
                box('Calibration / scratch',x+.16,y-.044-j*.094,.814,.162+.078*sin(j),.009,.013,.004,'graphite',.002,N=1,S=1)
        with rig('Cursor',-2.244,-.694,.868):
            box('Proof / felt',-2.244,-.696,.865,.303,.204,.076,.032,'dark',.016)
            box('Proof / notch',-2.244,-.691,.911,.215,.166,.037,.023,'steel',.012)
            box('Proof / index',-2.244,-.659,.931,.029,.106,.019,.009,'accent',.008,N=2)
