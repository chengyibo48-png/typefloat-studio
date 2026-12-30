from shapes import *
def body():
    # A soft bath toy moulded as one broad teardrop rather than flat bolted plates.
    p=bez([(-4.337,-.352),(-4.685,1.043,-4.509,1.742,-4.023,2.034),
        (-2.471,2.815,.813,2.588,2.801,1.878),(3.863,1.476,3.834,.603,3.238,.008),
        (2.834,-.387,2.361,-.465,1.953,-.479),(.552,-.507,-.147,-1.035,-2.488,-1.002),
        (-3.634,-.983,-4.169,-.871,-4.337,-.352)],16)
    plate('Bubble whale',p,0,2.39,'shell',.623,10)
    # Soft parting line on the side wall, away from the window.
    for s in (-1,1):
        ribbon=clean(p)
        pipe('Waterline',[(x,y,s*.382) for x,y in ribbon],.017,'detail',7,True)
    ribbonStart=len(parts)
    # Embracing transparent arched handle on the back of the whale.
    p=bez([(-.652,2.333),(-.64,3.253,.219,3.891,1.468,3.653),(2.696,3.421,2.999,2.601,2.813,1.544),
        (2.237,1.874),(2.386,2.573,1.932,3.042,1.329,3.138),(.566,3.259,.023,2.82,-.021,2.132)],15)
    plate('Breathing loop',p,0,.748,'rim',.191,7)
    for s in (1,-1):
        line('Jelly stripe',[(-.396,2.401),(-.224,3.288,.573,3.534,1.381,3.402),(2.315,3.237,2.638,2.439,2.542,1.909)],s*.371,.051,'detail',11,12)
    for x,y,a in [(-.337,2.451,-.241),(2.555,1.972,-.342)]:
        box('Socket',x,y,0,.828,.229,.991,.102,'accent',.078,a)
    # Splash-shaped blowhole.
    disk('Valve',-1.833,2.535,0,.26,.187,'detail',.061,'y',30)
    ring('Foam',-1.833,2.604,0,.227,.041,'cream','y',36)
    with rig('Spout',-1.833,2.607,0):
        for x,y,a,r in [(-2.193,2.877,.764,.133),(-1.92,3.075,.223,.137),(-1.566,2.998,-.595,.128)]:
            egg('Splash',x,y,0,r,r*1.625,r,'detail',a)
            egg('Catchlight',x-.024,y+.044,r*.953,r*.269,r*.386,r*.09,'white',a,12,6)
        egg('Spray',-2.19,3.441,0,.088,.088,.088,'accent',N=14,V=8)
    for q in parts[ribbonStart:]:q['skin']=0
    # Extra-large softly asymmetric glazed belly, tapering towards the flipper.
    p=bez([(-3.956,.951),(-3.813,1.786,-2.485,2.093,-1.074,2.078),(.568,2.061,1.67,1.446,1.478,.824),
        (1.283,.164,.644,-.213,-.796,-.334),(-2.768,-.502,-4.113,-.033,-3.956,.951)],18)
    shapeWindow(p,-1.226,.858,1.189,5.463,2.433,'oval',.5,.127,('rim','detail','cream'))
    # Front and rear faces, the counter below the mouth doubles as a depth gauge.
    x=2.229;y=1.089
    for s in [1,-1]:
        with rig('Blink',x,y,1.184):
            egg('Eye',x,y,s*1.184,.279,.293,.138,'dark',N=32,V=18)
            egg('Iris',x-.032,y-.044,s*1.273,.159,.171,.062,'rim',N=22,V=11)
            egg('Sparkle',x-.072,y+.064,s*1.322,.079,.077,.022,'white',N=18,V=9)
            egg('Light',x+.104,y+.024,s*1.308,.031,.031,.016,'glow',N=14,V=7)
        line('Smile',[(1.984,.673),(2.068,.45,2.435,.441,2.577,.726)],s*1.193,.038,'dark',10,14)
        egg('Dimple',2.716,.831,s*1.183,.166,.079,.036,'rose',.187,N=18,V=9)
        for j in range(3):line('Blush',[(2.645+.044*j,.79),(2.674+.044*j,.849)],1.22*s,.011,'cream',5)
        for x0,y0,r in [(1.754,1.553,.057),(1.503,1.629,.082),(1.287,1.784,.038),(2.748,1.335,.042)]:
            pin(x0,y0,1.176*s,r,'cream')
    display(1.927,.166,1.162,.62,.332,.163,'detail','rim')
    # A translucent fin curls around the underside of the window.
    x=1.132;y=.198
    with rig('Fin',x,y,1.201):
        q=bez([(1.256,.208),(1.499,-.203,.747,-.68,.282,-.625),(.034,-.612,.143,-.381,.269,-.272),(.422,-.112,.562,.012,.632,.053),(.86,.258,1.162,.344,1.256,.208)],11)
        plate('Flipper',q,1.452,.243,'rim',.108,6)
        r=clean(q);o=outward(r)[1]
        plate('Soft fin',r-o*.039,1.506,.234,'detail',.086)
        line('Ray',[(.373,-.527),(.621,-.505,.929,-.233,1.062,.047)],1.622,.029,'cream',7,12)
    # The miniature on this side is built as a separate assembly in cameos.py.
    with skin(0):
        x=-3.268;y=1.949;z=1.543
        disk('Lime',x,y,z,.317,.166,'detail',.052,N=40)
        disk('Pith',x,y,z+.084,.267,.071,'cream',.027,N=40)
        disk('Fruit',x,y,z+.123,.232,.037,'accent',.015,N=40)
        for u in np.arange(7)*tau/7:line('Slice',[(x,y),(x+.244*cos(u),y+.244*sin(u))],z+.143,.011,'cream')
        pin(x,y,z+.143,.042,'white')
        for j in range(3):
            pin(-2.588+j*.211,2.083+j*.031,1.274,.071-j*.012,'cream')
    with skin(1):
        X=-3.273;Y=1.968
        egg('Medusa',X,Y,1.536,.309,.211,.13,'accent',N=28,V=14)
        for i in [-1,0,1]:
            xx=X+i*.127
            line('Tentacle',[(xx,Y-.082),(xx-.132,Y-.25,xx+.085,Y-.285,xx-.036,Y-.459)],1.654,.023,'glow')
        for s in [-1,1]:egg('Dot',X+s*.081,Y,1.661,.031,.039,.016,'dark',N=12,V=6)
        for j in range(9): pin(-2.547+j*.156,2.132+.087*sin(.398*j),1.255,.032,'glow')
def fin():
    x=3.294;y=.909
    p=bez([(x-.377,y-.357),(x+.474,y-.165,x+.729,y-1.064,x+1.542,y-.782),(x+1.842,y-.713,x+1.68,y-.521,x+1.591,y-.467),
        (x+1.568,y-.394,x+1.34,y-.164,x+1.123,y+.027),
        (x+1.467,y+.413,x+1.675,y+.667,x+1.632,y+.851),(x+1.559,y+1.013,x+1.489,y+1.036,x+1.318,y+.966),
        (x+.701,y+.741,x+.436,y+.182,x-.198,y+.323)],10)
    tailStart=len(parts)
    with rig('Tail',x,y,0):
        plate('Silicone tail',p,0,.905,'accent',.189,7)
        for s in [-1,1]:
            for j in range(2):
                line('Fin mark',[(x+.379,y), (x+.727,y+.047-j*.179,x+1.008,y+.323-j*.711,x+1.383,y+.729-j*1.36)],s*.451,.041,'cream' if j==1 else 'sun',9,15)
            for j in range(3): pin(x+.719+j*.135,y+.269+j*.122,s*.444,.053-j*.009,'white')
    for q in parts[tailStart:]:q['skin']=0
    hit('dial',x+.912,y+.018,0,1.524,1.731,.991)
    knob(x+1.375,y+.608,.462,.371,.872)
    # The switch is a swivelling tail instead of a round control panel.
    with rig('Dial',x,y,0):
        disk('Socket',3.348,.914,.645,.252,.328,'rim',.043,N=40)
def straw():
    hand(2.846,-1.17,1.429,2.645,.617,.716)
    p=bez([(1.195,-.273),(1.531,-.86,2.056,-1.986,2.73,-2.484),
        (3.303,-2.921,4.375,-2.399,4.089,-1.811),(3.573,-.779,2.814,-.316,3.175,.172)],12)
    plate('Teardrop handle',p,0,1.328,'shell',.344,8)
    for s in [1,-1]:
        p=bez([(1.861,-.477),(1.639,-.758,2.682,-2.581,3.37,-2.376),
            (3.947,-2.253,3.849,-1.792,3.484,-1.398),(3.097,-.87,2.818,.014,1.861,-.477)],12)
        plate('Non slip patch',p,s*.602,.233,'rim',.105,6)
        line('Intake border',[(3.513,-2.081),(2.745,-1.683,2.994,-.538,1.862,-.209),(1.506,-.14,1.247,-.036)],s*.712,.188,'detail',14,15)
        line('Bubble diffuser',[(3.513,-2.081),(2.745,-1.683,2.994,-.538,1.862,-.209),(1.506,-.14,1.247,-.036)],s*.8,.158,'glaze',16,15)
        line('Straw core',[(3.513,-2.081),(2.745,-1.683,2.994,-.538,1.862,-.209),(1.506,-.14,1.247,-.036)],s*.842,.064,'accent',10,15)
        for j in range(6):
            pin(3.38-j*.118,-1.936+j*.208,s*.943,.043-j*.003,'white')
        for j in range(5):
            box('Rubber ripples',2.461+j*.143,-1.437-j*.154,s*.733,.351,.086,.047,.04,'shell',.019,.616)
        egg('Bubble cap',3.475,-2.054,s*.754,.269,.274,.211,'accent')
        ring('Port',3.475,-2.054,s*.951,.163,.037,'cream',N=32,V=9)
        star('Twinkle',3.475,-2.054,s*.967,.119,'rim')
    pipe('Elastic loop',[tuple(p)+ (0,) for p in bez([(-.521,-.635),(-.404,-1.662,.418,-2.077,2.451,-1.594)],24)],.116,'rim',12)
    pipe('Sleeve',[tuple(p)+ (0,) for p in bez([(-.166,-1.364),(.048,-1.606,.514,-1.804,1.036,-1.757)],15)],.14,'accent',12)
    action(.957,-.496,.905,1)
def blow():
    X=-5.36;Y=.634
    disk('Mouth root',-4.258,Y,0,1.458,.673,'rim',.158,'x',72,S=6)
    for j,m in enumerate(['detail','cream']):
        collar('Lip / undercut',-4.436-.196*j,Y,0,1.564-.03*j,.617,.293 if j==0 else .236,m,.087,'x',72,S=5)
    with rig('Lip',-4.592,Y,0):
        port(X-.069,Y)
        profile=[(-.061,1.135),(-.051,1.352),(-.018,1.441),(.048,1.536),(.145,1.592),(.256,1.611),
                (.36,1.607),(.607,1.518),(.73,1.411),(.807,1.27),(.752,1.192),(.415,1.008),(.179,.964),(.062,.998),(-.019,1.033)]
        lipStart=len(parts)
        lathe('Silicone roll',X,Y,0,profile,'accent','x',76,closed=True)
        ring('Outer stripe',X+.351,Y,0,1.597,.047,'cream','x',72,10)
        for q in parts[lipStart:]:q['skin']=0
        with skin(0):
            lathe('Lip / compression bead',X,Y,0,[(-.091,.984),(-.064,1.045),(.007,1.099),(.161,1.044),(.197,.91),(.156,.803),(.073,.748),(.049,.787),(.019,.878),(-.041,.924)],'mould','x',76,closed=True)
            lathe('Lip / folded silicone',X,Y,0,[(-.145,.901),(-.118,.963),(-.062,.994),(.011,.957),(.054,.862),(.067,.789),(.041,.716),(.006,.711),(-.044,.757),(-.091,.817)],'accent','x',76,closed=True)
            ring('Lip / channel shade',X+.065,Y,0,.716,.019,'lagoon','x',76,8)
            ring('Lip / curled wet edge',X+.022,Y,0,.714,.024,'pool','x',76,8)
        with skin(1):
            ring('Soft lip',X+.065,Y,0,.959,.194,'detail','x',72,14)
            ring('Film',X+.021,Y,0,.963,.207,'glaze','x',68,12)
        collar('Throat',X+.354,Y,0,.813,.151,.641,'rim',.036,'x',64)
        disk('Cavity',X+.612,Y,0,.747,.126,'dark',.018,'x',56)
        ring('Fluid',X+.344,Y,0,.662,.039,'glow','x',56)
        lipStart=len(parts)
        for j in range(14):
            a=tau*j/14
            egg('Dimple',X-.062,Y+1.279*cos(a),1.279*sin(a),.029,.103,.07,'cream' if j%3 else 'sun',rx(a),16,8)
            if j%3==0:egg('Pearl',X+.192,Y+1.59*cos(a),1.59*sin(a),.083,.04,.081,'sun',rx(a),16,8)
        for q in parts[lipStart:]:q['skin']=0
    # Wide three-fold floating bellows
    y=-.987
    disk('Pump base',-.922,y,0,.467,.443,'rim',.093,'x',40,S=4)
    disk('Air return',-2.369,y,0,.381,2.648,'rim',.063,'x',44)
    with rig('Pump',-1.028,y,0):
        for i in range(3):
            a=-1.462-i*.87
            lathe('Pleat',a,y,0,[(-.464,.309),(-.419,.421),(-.377,.562),(-.281,.648),(-.168,.691),(0,.697),(.192,.688),(.323,.621),(.384,.569),(.42,.442),(.469,.304)],'accent' if i!=1 else 'sun','x',48)
            ring('Mould seam',a,y,0,.697,.022,'cream','x',48,6)
            for j in [-1,1]:
                for k in range(3):pin(a+(k-1)*.151,y-.12,.68*j,.043,'white')
    with rig('PumpHead',-3.711,y,0):
        disk('Pump head',-3.748,y,0,.51,.244,'rim',.064,'x',48)
        disk('Pump stop',-3.881,y,0,.388,.152,'detail',.066,'x',40)
        disk('Button',-3.951,y,0,.265,.102,'cream',.047,'x',36)
    x=-1.834;y=-.642;z=1.128
    box('Float channel',x,y,z,1.554,.254,.143,.123,'rim',.062)
    for j in range(13):
        box('Capacity',x+.106*(j-6),y,z+.073,.019,.103 if not j%3 else .059,.021,.008,'white',.005,N=1,S=1)
    with rig('Buoy',x,y,z+.147):
        disk('Buoy',x,y,z+.137,.141,.157,'sun',.054,N=34)
        ring('Stripe',x,y,z+.213,.084,.031,'white',N=24)
        for s in [1,-1]:egg('Ear',x+s*.06,y+.126,z+.128,.04,.091,.042,'cream',s*-.17,N=12,V=6)
def nightsea():
    # A crown jelly softly closes its scalloped bell at every pulse.
    with skin(1):
        with rig('Lip',0,0,0):
            X=-5.36;Y=.634
            profile=[(-.061,1.047),(.036,1.199),(.199,1.373),(.466,1.571),(.752,1.662),(.971,1.68),(1.162,1.618),(1.138,1.436),(.751,1.418),(.357,1.262),(.144,1.025)]
            lathe('Crown jelly',X,Y,0,profile,'shell','x',80,closed=True)
            ring('Lip core',X+.016,Y,0,1.135,.082,'accent','x',68)
            ring('Phosphor',X-.049,Y,0,1.112,.032,'glow','x',68)
            for j in range(16):
                a=tau*j/16;u=cos(a);v=sin(a)
                egg('Lappet',X+.944,Y+1.563*u,1.563*v,.464,.231,.337,'accent' if j%2 else 'sun',rx(a),24,11)
                # Lobed epithelium. A rolled free margin folds back onto the
                # lower petal instead of ending in a second full ellipsoid.
                rows=[]
                for t,R,w,d in [(.085,1.258,.115,.042),(.222,1.414,.212,.134),(.431,1.522,.3,.221),(.68,1.559,.34,.284),(.929,1.569,.338,.278),(1.154,1.579,.314,.237),(1.312,1.588,.227,.173),(1.404,1.598,.121,.096),(1.426,1.602,.051,.039)]:
                    rows.append([(X+t,Y+(R+d*cos(q))*u-w*sin(q)*v,(R+d*cos(q))*v+w*sin(q)*u) for q in np.arange(18)*tau/18])
                put('Epithelium','lens',rows,grid(9,18)+[tuple(range(17,-1,-1)),tuple(range(144,162))])
                rim=[(X+t,Y+R*u-w*v,R*v+w*u) for t,R,w in [(1.061,1.756,-.261),(1.219,1.741,-.227),(1.344,1.704,-.144),(1.421,1.648,-.051),(1.435,1.63,0),(1.421,1.648,.051),(1.344,1.704,.144),(1.219,1.741,.227),(1.061,1.756,.261)]]
                pipe('Velum / rolled edge',rim,.015,'pool',7)
                pipe('Radial canal',[(X+t,Y+q*u,q*v) for t,q in [(.004,1.135),(.145,1.362),(.379,1.576),(.63,1.744),(.937,1.812),(1.162,1.76)]],.025,'glow',7)
                egg('Light bead',X+.848,Y+1.803*u,1.803*v,.048,.039,.046,'glow',N=12,V=6)
                if j%2:
                    pin(X+.406,Y+1.618*u,1.618*v,.053,'white')
        # Arcing transparent hood over a slender handle.
        with rig('Canopy',.405,2.155,0):
            for j in range(9):
                a=j*pi/8
                pts=[]
                for t in np.linspace(0,pi,28):
                    r=sin(t)
                    pts.append((.483-2.096*cos(t),2.208-.283*t/pi+r*(.717+.719*sin(a)),.938*r*cos(a)))
                pipe('Iridescent plume',pts,.074 if j%2==0 else .054,'accent' if j%4==0 else 'glow' if j%2==0 else 'sun',9)
            for j in range(7):
                t=.49+.357*j
                X=.483-2.096*cos(t);Y=2.208-.283*t/pi+1.436*sin(t)
                egg('Motes',X,Y,.076,.081+.022*sin(j*3),.074,.083,'glaze',N=17,V=8)
        with rig('Tail',0,0,0):
            for j in range(7):
                y=.799+(j-3)*.089
                a=(j-3)*.452
                Z=.21+.129*sin(j*3)
                q=bez([(3.251,y),(4.437,y+.162,4.535,y+a+.36,5.391-.049*j,y+.61*a+.253*cos(j*.914))],20)
                line('Tendrils',q,Z,.092-.022*(j%3),'accent' if j%2 else 'detail',9,7)
                X,Y=q[-1]
                egg('Tendril / bulb',X,Y,Z,.123,.108,.111,'glow' if j%2 else 'sun',N=16,V=9)
        # Segmented feelers in tidal_finish.py
        for j in range(13):
            x=-1.992+j*.268
            pin(x,2.228-.073*(x+1.26)**2,1.108,.039+.016*cos(j*1.472),'glow')
    with skin(0):
        # Straw and lime float on the evening soda.
        line('Ribbon straw',[(-3.401,1.933),(-3.926,2.919),(-4.041,3.1,-4.781,3.135)],0,.095,'cream',12,9)
        for j in range(4):disk('Candy stripe',-3.56-.091*j,2.23+.166*j,0,.097,.091,'sun',.013,'y',24,rot=.488)
        x=-3.758;y=2.575;z=.151
        for r,h,m in [(.589,.212,'rim'),(.533,.232,'cream'),(.488,.254,'detail')]:disk('Lime',x,y,z,r,h,m,.041,N=54)
        for j in range(8):
            a=tau*j/8
            line('Pith',[(x,y),(x+.51*cos(a),y+.51*sin(a))],z+.131,.021,'cream')
            X=x+.313*cos(a+.383);Y=y+.313*sin(a+.383)
            egg('Pip',X,Y,.28,.061,.032,.016,'cream',a+.383,12,6)
        pin(x,y,.284,.065,'cream')
        for j in range(3):
            x=-4.682+.344*j;y=2.732+.391*cos(11+j);r=.072+j*.036
            egg('Fizz',x,y,.32,r,r,r,'glaze')
            ring('Glint',x,y,.334,r,.011,'white',N=24,V=6)
def make():
    body();fin();straw();blow();nightsea()
    info['pitch']=.195;info['yaw']=-.49;info['roll']=.04
