from shapes import *
def transducer():
    x=-5.457;y=.268
    # The emitter sits at the forward illuminated rim. The voice coil pumps behind it.
    with rig('Horn',-1.779,y,0):
        profile=[(.101,2.185),(.207,2.25),(.355,2.242),(.733,2.035),(1.446,1.687),(2.253,1.409),(3.061,1.226),(3.509,1.205),
                 (3.602,1.06),(2.955,1.043),(2.25,1.221),(1.25,1.467),(.743,1.859),(.09,1.988)]
        with skin(0):
            lathe('Horn / hand spun',x,y,0,profile,'shell','x',88,closed=True)
            collar('Front baffle',x+.218,y,0,2.39,.467,.601,'walnut',.111,'x',92,S=6)
            ring('Quarter round',x+.061,y,0,2.316,.142,'wood','x',92,14)
            ring('Front edge',x-.036,y,0,2.169,.078,'gold','x',92,12)
            ring('Inset ring',x+.492,y,0,2.351,.076,'accent','x',92,12)
            for j in range(12):
                a=tau*j/12
                pts=[(x+u,y+cos(a)*r,sin(a)*r) for u,r in [(.497,2.197),(.731,2.037),(1.446,1.686),(2.248,1.41),(3.069,1.228),(3.411,1.205)]]
                pipe('Brass flare rib',pts,.044,'gold',10)
                p=bez([(-4.894,1.903),(-4.349,2.034,-3.334,1.552,-2.264,1.464),(-2.877,1.326,-4.063,1.63,-4.894,1.903)],10)
            # A long enamel inlay / short lines on opposite sides of the wooden horn.
            for s in [-1,1]:
                for j in [-1,1]:
                    vecs=[]
                    for a,r in [(.627,2.099),(.744,2.051),(1.446,1.712),(2.253,1.431),(3.056,1.248)]:
                        ang=.244*j
                        vecs.append((x+a,y+sin(ang)*r,s*r*cos(ang)))
                    pipe('Waveguide',vecs,.07,'accent',11);pipe('Waveguide trim',[(X,Y,Z+.063*s) for X,Y,Z in vecs],.018,'cream',7)
                for j in range(3):
                    star('Decal',x+.908+j*.292,y,2.013*s-j*.126*s,.139-j*.027,'cream',4)
        with skin(1):
            # A stepped dodecagonal waveguide, emissive bars under an air-gapped aluminium cage.
            lathe('Folded cone',x,y,0,profile,'rim','x',12,closed=True)
            for X,R,w,d,m in [(.072,2.388,.429,.281,'gold'),(.263,2.412,.252,.178,'dark'),(.419,2.352,.227,.102,'detail'),(.548,2.277,.202,.192,'rim'),(1.663,1.72,.183,.114,'accent'),(2.413,1.484,.261,.128,'shell')]:
                collar('Facet rim',x+X,y,0,R,w,d,m,.047,'x',12)
            for j in range(12):
                a=tau*(j+.5)/12
                with swing(x,y,0,rx(a)):
                    box('Segment',x+.312,y+2.304,0,.676,.167,.446,.065,'shell',.041)
                    for t in range(3):box('Channel',x+.055+t*.208,y+2.401,0,.077,.061,.274,.026,'meter'+str((j+t)%6),.017,N=2)
                    pts=[(.589,2.18),(1.676,1.624),(2.471,1.384),(3.336,1.211)]
                    line('Guard',[(x+X,y+r) for X,r in pts],0,.071,'gold',9)
                    for u in [-1,1]:
                        line('Sweep',[(x+X,y+r-.082) for X,r in pts],u*.192,.037,'detail' if u==1 else 'accent',9)
                    for t in range(6):
                        R=1.984-.0522*t
                        for k in (-1,1):
                            box('LED',x+.821+t*.107,y+R,k*(.307+.012*t),.061,.044,.138+.022*t,.018,'meter'+str(t),.011,-.454,N=2)
            ring('Pulse trim',x-.113,y,0,2.073,.051,'accent','x',84)
        disk('Transducer / film',x+.635,y,0,2.01,.127,'dark',.038,'x',80)
        ring('Rubber roll',x+.122,y,0,1.94,.206,'rim','x',84,12)
        ring('Baffle rim',x+.089,y,0,1.742,.049,'gold','x',80)
        with rig('Diaphragm',x+.536,y,0):
            port(x-.176,y,0)
            for k,offset in [(0,.07),(1,0.)]:
                with skin(k):
                    # Keep the moving return lip clear of both the fixed grille
                    # and the felt backing at the limits of the voice coil.
                    lathe('Dished diaphragm',x,y,0,[(.422,1.674),(.456,.509),(.382,.651),(.273,1.276),(.096+offset,1.674),(.071+offset,1.694)],'weave','x',80,closed=True)
                    for j in range(5):
                        ring('Flexure',x+.115+offset*(1-j/5)+j*.043,y,0,1.579-j*.157,.019,'rim','x',70,6)
            disk('Coil cup',x+.304,y,0,.798,.136,'dark',.058,'x',68)
            ring('Coil ring',x+.176,y,0,.709,.067,'glow','x',64,9)
            egg('Dust dome',x+.229,y,0,.342,.584,.584,'gold',N=44,V=20)
            ring('Voice coil',x-.038,y,0,.322,.031,'dark','x',48)
            ring('Ripple',x+.236,y,0,.903,.029,'detail','x',62)
        for j in range(8):
            a=j*tau/8+.256
            disk('Retainer',x-.092,y+2.221*cos(a),2.221*sin(a),.058,.056,'steel',.014,'x',18)
        for X,R,d,m in [(-2.169,1.316,.187,'gold'),(-1.924,1.325,.322,'rim'),(-1.714,1.353,.098,'detail')]:
            disk('Collar',X,y,0,R,d,m,.034,'x',72)
def cabinet():
    p=bez([(-1.901,-1.006),(-1.934,1.619),(-.443,1.891,1.946,2.106,3.343,1.976),
        (4.718,1.869,5.376,1.178,5.282,.369),(5.124,-.737,4.338,-1.045,3.201,-1.026),
        (1.037,-1.156,-.551,-1.221,-1.901,-1.006)],13)
    plate('Radio case',p,0,1.889,'rim',.185,6)
    q=clean(p);n=outward(q)[1]
    for s in [-1,1]:
        plate('Case veneer',q-n*.089,s*.901,.185,'shell',.073,4)
        frame('Trim',q-n*.121,s*.982,.095,.072,'gold',.031,4)
    # The miniature on this side is built as a separate assembly in cameos.py.
    with skin(0):
        p=rounded([(-1.26,1.631),(-.684,3.382),(2.841,3.398),(3.543,1.89),(3.128,1.864),(2.511,2.939),(-.364,2.926),(-.844,1.517)],[.127,.324,.375,.153,.114,.148,.168,.08],7)
        plate('Bakelite handle',p,0,.783,'walnut',.148,6)
        for s in [-1,1]:
            line('Highlight',[(-1.053,1.887),(-.611,3.136),(2.641,3.156),(3.31,1.911)],.389*s,.039,'gold',8)
        for j in range(12):
            box('Leather wrap',.041+.174*j,3.158,0,.156,.507,.872,.078,'grip',.051)
        for x,y in [(-1.117,1.799),(3.303,1.972)]:
            box('Ear',x,y,0,.789,.249,1.029,.117,'accent',.071)
            bolt(x,y,.533,.094)
        disk('Antenna foot',3.911,1.956,0,.257,.313,'wood',.073,'y',42)
        with swing(3.919,2.032,0,-.829):
            disk('Aerial',3.919,2.644,0,.069,1.334,'gold',.021,'y',26)
            disk('Aerial',3.919,3.615,0,.047,.949,'steel',.018,'y',22)
            egg('Tip',3.919,4.084,0,.131,.131,.131,'accent',N=22,V=11)
        for j in range(5):
            with rig('Preset'+str(j),-.305+j*.47,1.976,.107):
                box('Preset',-.305+j*.47,1.976,.107,.359,.238,.627,.091,'cream' if j!=2 else 'accent',.066)
        box('Equalizer',3.714,.554,.991,1.651,2.177,.133,.411,'weave',.058)
        for j in range(7):
            X=3.14+j*.19
            box('Grill',X,.488,1.071,.071,1.959,.07,.036,'grip',.021,N=3)
    with skin(1):
        for j in range(2):
            Z=-.326+j*.655
            pts=[(-1.521,1.658),(-1.139,2.764),(-.748,3.25),(1.948,3.448),(2.513,3.251),(3.145,1.885)]
            line('Handle cage',pts,Z,.139,'gold',11)
            line('Light strip',[(u,v+.069) for u,v in pts],Z+.076,.046,'accent',8)
        box('Bridge',.701,3.363,0,2.707,.408,1.056,.136,'dark',.086,.067)
        for j in range(12):box('Bridge led',-.241+j*.174,3.289+.012*j,.525,.084,.19,.047,.041,'glow' if j not in [4,7,11] else 'accent',.015,.067,N=2)
        box('Synth',3.978,.438,1.01,2.019,1.943,.178,.232,'dark',.078)
        for j in range(10):
            X=-.607+j*.322
            with rig('Latch'+str(j//2),-.607+2*(j//2)*.322,2.003,0):box('Tactile',X,2.003,0,.28,.297,.731,.073,'accent' if j%3 else 'detail',.049)
        for j in range(4):
            x=3.66+j*.315
            top=2.538+.193*sin(j)
            box('Channel',x,top-.666,.304,.22,1.463,.157,.056,'brushed',.021)
            for sign in [-1,1]:
                box('Slide / rail',x+.085*sign,top-.328,.395,.031,.786,.062,.015,'brushed',.009,N=2,S=1)
            box('Slide / upper stop',x,top+.047,.391,.219,.057,.077,.019,'rim',.01,N=2,S=1)
            with rig('Slide'+str(j),x,top,.446):
                box('Slide / shoe',x,top,.413,.059,.073,.061,.013,'rim',.01,N=2,S=1)
                box('Slide',x,top,.482,.224,.094,.101,.038,'detail',.026,N=3,S=2)
        for j in range(4):
            for k in range(3):
                box('Pad',3.417+j*.311,.004+k*.217,1.162,.262,.148,.163,.046,'rim' if k!=1 else 'accent',.029)
def vu():
    x=.773;y=.526;w=4.385;h=1.696
    p=bez([(x-w/2,y-h/2+.205),(x-2.074,y+.391,x-.993,y+h/2,x,y+h/2),(x+1.141,y+h/2,x+2.089,y+.328,x+w/2,y-h/2+.222),
        (x+w/2+.012,y-h/2,x+w/2-.279,y-h/2),(x-w/2+.235,y-h/2),(x-w/2-.031,y-h/2,x-w/2,y-h/2+.205)],13)
    shapeWindow(p,x,y,1.012,w,h,'arch',.211,.157,('rim','gold','accent'))
    for j in range(27):
        a=(j-13)/13
        box('Meter tick',x+a*1.386,1.668-a*a*.392,1.047,.027,.088 if j%4 else .151,.026,.013,'dark' if j<22 else 'accent',.009,-a*.471,N=2,S=1)
    # Moving needle below the type volume; its transparent amber tip only grazes the bottom edge.
    with rig('Needle',x,-.486,1.343):
        with skin(0):
            p=rounded([(x-.064,-.5),(x+.068,-.5),(x+.05,-.197),(x+.024,-.063),(x-.012,-.066)],.021)
            plate('Needle',p,1.368,.048,'accent',.012)
            pin(x,-.108,1.392,.039,'glow')
        with skin(1):
            p=rounded([(x-.062,-.511),(x+.062,-.511),(x+.018,-.085),(x-.032,-.088)],.017)
            plate('Pointer',p,1.389,.061,'glow',.016)
    for x1,y1,m,r in [(x,-.54,'gold',.267),(x,-.54,'dark',.209),(x,-.54,'detail',.124)]:
        disk('Instrument',x1,y1,1.471-r*.398,r,.145,m,.039,N=38)
    box('Station rail',-.519,-.619,1.025,1.78,.219,.143,.099,'rim',.049)
    for j in range(7):
        box('Preset',-1.144+j*.211,-.623,1.114,.103,.064,.054,.029,'glow' if j%2 else 'detail',.019,N=2)
    display(2.163,-.655,1.059,.884,.327,.143,'dark','gold')
    x=4.055;y=.731
    disk('Volume',x,y,1.123,.763,.141,'dark',.047,N=58)
    ring('Volume',x,y,1.193,.689,.047,'gold',N=54)
    with rig('Dial',x,y,1.259):
        disk('Tuner',x,y,1.305,.598,.266,'accent',.073,N=60)
        disk('Dial',x,y,1.438,.463,.115,'rim',.037,N=52)
        for j in range(22):
            a=tau*j/22
            box('Frequency',x+.392*cos(a),y+.392*sin(a),1.504,.082 if j%2 else .046,.019,.034,.009,'cream',.006,a,N=2,S=1)
        box('Frequency',x,y+.153,1.515,.053,.348,.038,.026,'glow',.016)
        pin(x,y,1.532,.091,'gold')
    knob(x,y,1.55,.741)
    with skin(0):tag(3.917,-.391,1.161,'F M   1 0 6',.833,False,'walnut','cream')
    with skin(1):
        for j in range(12):
            with rig('V'+str(j),-.709+j*.265,1.621,1.12):
                box('Channel',-.709+j*.265,1.694,1.119,.124,.152,.096,.039,'meter'+str(j//2),.029)
def mic():
    # A tape-feed grip with a working reel and a wind-off switch.
    x=3.257;y=-2.131;a=.418
    hand(x,y,1.863,2.991,a,.731)
    with swing(x,y,0,a):
        p=rounded([(x-1.188,y+1.313),(x+1.132,y+1.512),(x+.932,y+.512),(x+1.063,y-1.541),(x-1.146,y-1.511),(x-.909,y+.304)],[.146,.324,.411,.498,.463,.328],7)
        plate('Damped grip',p,0,1.203,'rim',.158,6)
        for s in [-1,1]:
            box('Cassette box',x,y-.137,.591*s,1.68,2.36,.179,.311,'grip',.076)
            with skin(0):
                box('Tape',x,y-.039,.671*s,1.317,1.976,.168,.191,'wood',.079)
                for j in range(4):box('Speaker line',x,y-.451-j*.119,.752*s,.977-j*.109,.047,.038,.024,'walnut',.016,N=2)
            with skin(1):
                box('Cassette',x,y-.023,.677*s,1.392,1.961,.199,.129,'shell',.054)
                for j in range(5):
                    box('Key',x-.491+j*.242,y-.672,.801*s,.153,.35,.154,.047,'detail' if j==1 else 'dark',.034)
                    box('Legend',x-.491+j*.242,y-.608,.879*s,.089,.033,.019,.016,'glow',.006)
            box('Film',x,y+.212,.779*s,1.197,.877,.133,.271,'dark',.059)
            disk('Hub',x+.185,y+.212,.839*s,.304,.104,'cream',.041,N=42)
            disk('Hub',x+.185,y+.212,.871*s,.156,.09,'rim',.036,N=32)
            disk('Feed',x-.334,y+.211,.836*s,.167,.124,'gold',.043,N=32)
            box('Reel cover',x,y+.213,.974*s,1.17,.837,.167,.217,'window',.079)
        box('Foot',x,y-1.392,0,1.937,.281,1.196,.127,'accent',.091)
    X=x+cos(a)*.185-sin(a)*.212;Y=y+sin(a)*.185+cos(a)*.212
    with rig('Reel',X,Y,.927):
        for j in range(6):
            A=j*tau/6
            disk('Leader',X+.213*cos(A),Y+.213*sin(A),.912,.054,.047,'dark',.015,N=18)
        pin(X,Y,.941,.061,'glow')
    line('Bail',[(-1.014,-.934),(-.826,-2.748,.991,-2.662,2.87,-2.499)],0,.158,'rim',12,24)
    line('Bail edge',[(-1.014,-.934),(-.826,-2.748,.991,-2.662,2.87,-2.499)],.142,.032,'gold',8,24)
    action(1.184,-1.053,1.089,5)
def make():
    cabinet();vu();mic();transducer()
    info['yaw']=-.557;info['pitch']=.228;info['roll']=.031
