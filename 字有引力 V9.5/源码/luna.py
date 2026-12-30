from shapes import *
def iris(x,y):
    # All front optics are concentric. Each overlapping blade is cut as a curved polygon.
    disk('Deep flock',x+.583,y,0,1.05,.136,'black',.033,'x',72)
    with rig('Aperture',x+.347,y,0):
        dome=lathe('Curved element',x+.423,y,0,[(-.051,.168),(-.046,.354),(-.035,.463),(.014,.747),(.029,.769)],'lens','x',66)
        disk('Inner reflection',x+.488,y,0,.832,.052,'screen',.012,'x',60)
        ring('Iris',x+.368,y,0,.367,.009,'glow','x',62)
        ring('Depth',x+.363,y,0,.32,.008,'gold','x',58)
        egg('Optical highlight',x+.351,y+.17,.118,.008,.056,.097,'glaze',N=18,V=9)
        egg('Optical centre',x+.409,y,0,.026,.312,.312,'dark',N=40,V=18)
        for j in range(9):
            a=tau*j/9
            p=bez([(.394,-.187),(.624,-.121,.814,.144,.941,.407),(.804,.693,.549,.814),(.482,.697,.433,.527),(.468,.234,.256,.203,.394,-.187)],7)
            # Stagger the leaves axially. Each crescent sits on its own plane
            # and has a narrow polished cutting edge on its forward face.
            h=x+.235+.014*j
            p=p@rz(a)[:2,:2].T+[h,y]
            with rig('Blade'+str(j),h,y+.839*sin(a+.43),.839*cos(a+.43)),swing(h,y,0,ry(-pi/2)):
                plate('Iris blade',p,0,.009,'alloy' if j%2 else 'dark',.003,2)
                pipe('Iris / polished arris',[(u,v,.0045) for u,v in p[1:7]],.0029,'rim' if j%2 else 'alloy',5)
        ring('Stray light baffle',x+.202,y,0,.931,.027,'black','x',76)
    collar('Light trap',x+.291,y,0,1.151,.091,.691,'dark',.024,'x',80)
    collar('Optics / front shoulder',x+.036,y,0,1.083,.155,.092,'felt',.011,'x',80,S=1)
    collar('Optics / clamp',x+.002,y,0,1.021,.093,.069,'alloy',.009,'x',88,S=1)
    ring('Throat',x-.029,y,0,.943,.009,'gold','x',84,V=6)
    for j in range(24):
        t=tau*j/24
        box('Optics / lock lug',x-.037,y+.982*cos(t),.982*sin(t),.024,.069,.163,.009,'dark',.006,rx(t),N=1,S=1)
    collar('Optics / lens seat',x+.127,y,0,1.092,.188,.131,'felt',.015,'x',76,S=1)
    # Soft inner glint, kept beyond the aperture so the rim does not become opaque.
    disk('Protective coating',x+.078,y,0,.94,.047,'lens',.019,'x',72)
def flute(name,x,y,z,length,R,count,ma,mb):
    if name=='Focus':
        # A single corrugated sleeve. A smooth crest and root join at each
        # flank, so specular lines follow the grip instead of floating on it.
        n=8*count
        theta=tau*np.arange(n)/n
        r=R+.011+.013*np.tanh(1.34*np.cos(theta*count))
        v=[];ns=[]
        for s in (-1,1):
            for i,h in enumerate([(.449,.016),(.442,.003),(.427,0)][::(-s)]):
                a,b=(r-h[1])*np.cos(theta),(r-h[1])*np.sin(theta)
                v.append(np.column_stack((np.full(n,x+length*s*h[0]),a+y,b+z)))
                d=np.roll(v[-1],-1,axis=0)-np.roll(v[-1],1,axis=0)
                q=norm(np.cross(d,[1,0,0]))
                ns.append(norm(q+[s*(h[1]*95),0,0]))
        put('Focus / scalloped rubber','graphiteRubber',v,grid(6,n),ns)
        disk('Focus / ground',x,y,z,R-.003,length,ma,.022,'x',84,S=2)
        return
    disk(name,x,y,z,R,length,ma,.047,'x',72,S=4)
    for j in range(count):
        a=tau*j/count
        box('Flute',x,y+cos(a)*R,z+sin(a)*R,length*.897,.043,pi*R/count,.02,mb,.011,rx(a),N=2,S=1)
def optics():
    y=.643
    disk('Mount',-.641,y,0,1.252,.866,'dark',.077,'x',76)
    disk('Lock ring',-.978,y,0,1.301,.174,'gold',.046,'x',76)
    disk('Shoulder',-1.083,y,0,1.212,.311,'rim',.041,'x',68)
    with rig('Lens',-.985,y,0):
        with skin(0):
            disk('Zoom sleeve',-2.69,y,0,1.044,3.422,'shell',.044,'x',76)
            flute('Focus memory',-1.454,y,0,.627,1.267,51,'dark','rim')
            for x,r,l,m in [(-1.844,1.218,.121,'gold'),(-1.946,1.216,.069,'accent'),(-2.221,1.196,.503,'dark'),(-2.546,1.187,.111,'shell'),(-2.655,1.204,.074,'detail')]:
                disk('Barrel bands',x,y,0,r,l,m,.015,'x',72)
            for j in range(33):
                a=tau*j/33
                box('Distance scale',-2.418 if j%3 else -2.373,y+1.2*cos(a),1.2*sin(a),.088 if j%3 else .164,.017,.024,.009,'paper' if j%6 else 'accent',.006,rx(a),N=1,S=1)
            label('50',-2.124,y+.149,1.192,.225,.16,'paper')
            label('F2',-2.124,y-.148,1.192,.213,.128,'accent')
            with rig('Focus',-3.366,y,0):
                flute('Focus',-3.367,y,0,1.197,1.298,71,'black','rim')
                for X in (-3.964,-2.772):
                    disk('Focus ring',X,y,0,1.302,.079,'shell',.021,'x',76)
                for j in range(5):box('Lens mark',-3.367,y-.064*(j-2),1.335,.594 if j==2 else .274,.018,.023,.009,'accent',.007,N=2)
            disk('End cap',-4.211,y,0,1.29,.423,'dark',.043,'x',76)
            ring('Lens line',-4.249,y,0,1.283,.043,'accent','x',76)
            ring('Lens trim',-4.082,y,0,1.292,.023,'gold','x',76)
        with skin(1):
            # Hand-pleated wine leather folds; bronze extension linkages and a wood standard.
            from optical_finish import accordion
            accordion(y)
            with rig('Focus',-4.268,y,0):
                flute('Brass dial',-4.27,y,0,.407,1.17,48,'gold','accent')
                ring('Bronze line',-4.461,y,0,1.162,.038,'rim','x',76)
        with rig('Hood',-4.289,y,0):
            # Nested travel hood. Two actual notches are built in the outer and inner mesh.
            X=-5.746
            port(X-.036,y,0);iris(X+.555,y)
            with skin(0):
                N=128;t=np.linspace(0,tau,N,endpoint=False)
                notch=(np.maximum(np.cos(t*2)-.22,0)/.78)**1.82
                rings=[]
                for d,r in [(1.511,1.278),(1.415,1.331),(.403,1.507),(.094,1.579),(.012,1.546),(.012,1.421),(.047,1.379),(.21,1.348),(1.471,1.135)]:
                    axial=X+d+.414*notch*np.clip(1-d*.949,0,1)
                    Y=y+r*np.cos(t);Z=r*np.sin(t)
                    rings.append(np.stack([axial,Y,Z],axis=-1))
                faces=grid(len(rings),N,True)
                put('Petal hood','shell',rings,[tuple(reversed(f)) for f in faces])
                pipe('Hood nose',rings[4],.011,'gold',7,True)
                pipe('Gloss inner',rings[5],.014,'felt',7,True)
                for j in range(4):ring('Baffle',-4.711+j*.077,y,0,1.196,.027,'dark','x',72)
                for txt,xp,yp,ww,hh in [('M O O N',-4.963,.103,.766,.178),('8 5     1 : 2',-4.971,-.152,.671,.103)]:
                    face=label(txt,xp,y+yp,1.412,ww,hh,'cream')
                    xx=face['v'][:,0]-X;yy=face['v'][:,1]-y
                    f=np.interp(xx,[.012,.094,.403,1.415],[1.546,1.579,1.507,1.331])
                    face['v'][:,2]=np.sqrt(f**2-yy**2)+.011
            with skin(1):
                lathe('Heliar',-5.711,y,0,[(0,1.337),(.055,1.387),(.197,1.388),(.298,1.314),(.561,1.236),(.914,1.18),(1.354,1.19),(1.399,1.112),(1.162,1.069),(.397,1.143),(.011,1.197)],'gold','x',80,closed=True)
                for x,r,t,m in [(-5.582,1.377,.051,'shell'),(-5.426,1.318,.036,'dark'),(-5.108,1.222,.034,'dark'),(-4.788,1.183,.041,'accent')]:ring('Brass relief',x,y,0,r,t,m,'x',76)
                collar('Velvet',-5.253,y,0,1.208,.139,.725,'rim',.033,'x',72)
                for j in range(8):
                    a=j*tau/8
                    egg('Stay',-4.731,y+1.168*cos(a),1.168*sin(a),.206,.067,.056,'accent',rx(a),16,8)
def camera():
    # Low optical bench, finder and removable back.
    p=rounded([(-.812,-.522),(-.752,1.567),(-.431,1.899),(4.179,1.912),(4.546,1.624),(4.596,-.283),(4.306,-.535)],.166,6)
    plate('Camera',p,0,1.928,'dark',.139,5)
    q=clean(p);o=outward(q)[1]
    for s in [-1,1]:
        plate('Leatherette',q-o*.126,s*.938,.184,'rim',.084)
        box('Top plate',1.93,1.801,s*.939,4.81,.307,.219,.084,'shell',.052)
        box('Chrome rebate',1.891,1.877,s*1.045,4.598,.047,.032,.026,'gold',.013)
        for xx,yy in [(-.325,1.807),(3.896,1.808),(-.374,-.231),(3.979,-.207)]:bolt(xx,yy,1.048*s,.069,s)
    box('Base',1.917,-.443,0,5.295,.217,2.014,.093,'shell',.059)
    # The miniature on this side is built as a separate assembly in cameos.py.
    box('Socket',4.694,.837,0,.908,.813,1.326,.188,'shell',.115)
    box('Eyepiece',5.229,.836,0,.406,1.099,1.598,.181,'rim',.093)
    box('Eyecup',5.429,.836,0,.189,.928,1.403,.094,'dark',.043)
    disk('Ocular',5.526,.837,0,.383,.08,'lens',.033,'x',44)
    ring('Ocular ring',5.537,.837,0,.385,.034,'gold','x',48)
    with skin(0):
        p=rounded([(.812,1.884),(1.275,2.721),(2.77,2.721),(3.141,1.884)],.137,6)
        plate('Prism',p,0,1.681,'shell',.09)
        box('Viewfinder',1.989,2.291,.823,1.343,.494,.297,.109,'dark',.052)
        box('Window',1.995,2.31,.982,1.118,.317,.079,.063,'lens',.032)
        for x in [1.551,2.416]:box('Meter',x,2.296,1.036,.079,.191,.027,.031,'glow',.011)
        label('L U N A',1.986,2.276,1.025,.584,.121,'cream')
        for j in [-1,1]:box('Shoe',1.996,2.723,j*.236,.731,.086,.116,.029,'steel',.018)
        for j in range(2):box('Locator',4.769,.867-.161*j,.681,.537,.061,.043,.021,'accent' if j==0 else 'gold',.014)
    with skin(1):
        # Folding waist-level finder and a traditional brass view frame.
        box('Finder mount',2.093,1.977,0,1.617,.242,1.251,.07,'gold',.044)
        p=rounded([(1.377,1.961),(1.013,2.898),(2.908,3.034),(2.742,1.967)],.078)
        plate('Hooded finder',p,0,1.14,'rim',.042)
        box('Top rail',1.977,2.943,0,2.012,.12,1.293,.052,'gold',.031,.073)
        for j in range(3):
            line('Fold',[(1.143+j*.083,2.736-j*.19),(1.945,2.518-j*.178),(2.882-j*.043,2.828-j*.198)],.58,.029,'shell')
        for j in [-1,1]:box('Wire frame',.278+j*.496,2.482,0,.047,1.192,.047,.022,'gold',.016)
        box('Wire frame',.278,3.052,0,1.034,.052,.052,.022,'gold',.014)
        line('Cable',[(4.432,1.521),(5.11,2.283,5.55,2.173,5.676,1.9),(6.22,.312,5.416,-.01,5.227,-.552)],.083,.043,'rim',8,13)
        egg('Bulb',5.252,-.817,.071,.224,.362,.24,'detail',-.279)
    for x,r in [(.261,.396),(3.624,.506)]:
        disk('Shutter speed',x,2.023,0,r,.281,'dark',.039,'y',48)
        if x==.261:disk('Release',x,2.171,0,r*.603,.142,'accent',.035,'y',38)
        for j in range(29):
            a=tau*j/29
            box('Shutter knurl',x+r*cos(a),2.024,r*sin(a),.034,.188,.047,.014,'gold',.009,ry(-a),N=2,S=1)
    shapeWindow(rectangle(1.158,.814,3.313,1.311,.158),1.158,.814,1.044,3.313,1.311,'box',.158,.089,('shell','gold','dark'))
    with rig('Slide',1.321,-.137,1.063):
        box('Film leader',1.304,-.161,1.072,2.433,.229,.123,.033,'dark',.02)
        for j in range(13):box('Sprocket',.209+.176*j,-.185,1.144,.083,.069,.033,.015,'cream',.008,N=2)
    x=3.72;y=1.002
    disk('Wheel',x,y,1.09,.565,.171,'gold',.041,N=54)
    with rig('Dial',x,y,1.201):
        disk('Jog',x,y,1.257,.496,.224,'dark',.056,N=56)
        for j in range(27):
            a=j*tau/27
            box('Exposure',x+.403*cos(a),y+.403*sin(a),1.373,.104 if j%3==0 else .072,.022,.023,.009,'accent' if j%3==0 else 'paper',.006,a,N=2)
        disk('Speed',x,y,1.365,.274,.066,'shell',.026,N=42)
        label('200',x,y,1.402,.349,.158,'cream')
    knob(x,y,1.421,.532)
    with rig('Handle',3.627,.862,1.398):
        box('Advance',4.083,.686,1.426,.987,.153,.124,.077,'gold',.042,-.45)
        disk('Winder',4.464,.51,1.538,.141,.332,'accent',.031,N=28)
    display(3.589,.116,1.032,.898,.409,.044,'dark','gold')
    charm(4.55,.044,.377,3)
def grip():
    x=3.286;y=-1.641
    hand(x,y,1.688,2.798,.401,.746)
    with swing(x,y,0,.401):
        p=rounded([(x-.901,y+1.49),(x+.836,y+1.371),(x+.69,y-.316),(x+.886,y-1.317),(x+.719,y-1.462),(x-.849,y-1.393)],.203,7)
        plate('Cassette',p,0,1.254,'shell',.118,5)
        for s in [1,-1]:
            box('Leather palm',x,y-.143,.61*s,1.366,2.266,.257,.259,'grip',.119,S=5)
            for j in range(20):
                for u in [-1,1]:box('Stitch',x+.555*u,y+.703-j*.092,s*.736,.019,.041,.025,.009,'gold',.009,.117,N=1,S=1)
            with skin(0):
                box('Film chamber',x,y-.195,.746*s,.891,1.275,.161,.154,'dark',.052)
                box('Film track',x,y-.195,.836*s,.583,1.12,.063,.083,'accent',.028)
                label('135',x,y-.125,.872*s,.357,.204,'dark',back=s<0)
                for j in [-1,1]:box('Clip',x,y-.185+.483*j,.877*s,.67,.104,.067,.041,'steel',.023)
            with skin(1):
                for X in [-1,1]:box('Inlay',x+.397*X,y-.216,.746*s,.04,1.391,.045,.02,'gold',.013)
                disk('Latch',x,y-.177,.784*s,.38,.154,'accent',.061,N=42)
                disk('Latch crown',x,y-.177,.856*s,.312,.121,'rim',.043,N=38)
                star('Compass',x,y-.177,.927*s,.262,'cream',8,.381)
        box('Plate',x,y-1.334,0,1.682,.151,1.23,.065,'gold',.048)
        box('Plate',x,y-1.431,0,1.765,.141,1.251,.058,'dark',.036)
    p=rounded([(-.646,-.457),(-.088,-1.688),(2.615,-1.911),(2.73,-1.696),(.066,-1.479),(-.329,-.329)],.163,5)
    plate('Suspension hoop',p,0,.417,'dark',.068)
    for s in [1,-1]:
        line('Hoop',[(.046,-1.583),(2.318,-1.763)],s*.204,.024,'gold')
    action(1.426,-.504,.812,3)
def make():
    grip();camera();optics()
    info['yaw']=-.623;info['pitch']=.256;info['roll']=.08
