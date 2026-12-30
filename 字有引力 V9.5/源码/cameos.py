"""Independent kinetic cameos on the reverse. World X points left when the reverse is viewed."""
from kit import *

def needle(n,x,y,z,w,h,m='gold',a=0,d=.028):
    return box(n,x,y,z,w,h,d,min(w,h)*.4,m,min(w,h,d)*.28,a,N=2,S=1)

def postal():
    hit('story',.55,.827,-.908,4.642,1.891,.317,0)
    with skin(0):
        # Enamel pin of a two-seat mailplane over a real brass wire route.
        label('A I R   M A I L',.573,1.58,-.714,1.716,.195,'rim',back=True)
        for s in (-1,1):
            for k in range(2):needle('Speed lines',.573+s*1.313,1.611-.069*k,-.72,.622-k*.151,.025,'accent')
        for x,y,r in [(-.692,.494,.236),(1.882,1.088,.214),(.762,.174,.138)]:
            for j in range(3):
                egg('Spun cloud',x+(j-1)*r*.936,y-.048*(j%2==0),-.748,r*.868,r*(.427+.305*(j==1)),.054,'white',N=12,V=6)
        for j in range(18):
            x=-1.142+j*.213
            y=.773-.36*sin(x*1.95)
            a=atan(-.702*cos(x*1.95))
            needle('Mail path',x,y,-.735,.126,.051,'detail' if j%3 else 'rim',a)
        for x,y in [(-1.345,.949),(2.619,1.095)]:
            ring('Destination',x,y,-.732,.107,.028,'accent',N=20,V=6)
            pin(x,y,-.738,.046,'gold')
        x=.645;y=.783
        with rig('Courier',x,y,-.886):
            egg('Fuselage',x,y,-.911,.561,.12,.126,'accent',-.021,24,11)
            egg('Cockpit',x-.122,y+.078,-.977,.173,.109,.089,'rim',.1,N=20,V=8)
            for s in [-1,1]:
                wing=rounded([(x-.191,y),(x+.187,y+.512*s),(x+.344,y+.512*s),(x+.174,y)],.05,4)
                plate('Painted wing',wing,-.929,.122,'accent',.037,2)
                needle('Wing tip',x+.234,y+.42*s,-.99,.181,.056,'shell',0,.035)
                needle('Rudder',x+.437,y+.105*s,-.936,.122,.301,'rim',.346*s,.087)
            egg('Pin',x-.517,y,-.913,.077,.127,.127,'gold',N=20,V=10)
            collar('Motor / copper bearing',x-.58,y,-.913,.099,.051,.045,'brightBrass',.009,'x',28)
            disk('Motor / undercut',x-.609,y,-.913,.062,.037,'dark',.006,'x',24)
            with rig('Propeller',x-.62,y,-.913):
                disk('Motor / collet',x-.64,y,-.913,.083,.058,'gold',.012,'x',26)
                egg('Spinner',x-.667,y,-.913,.049,.063,.063,'accent',N=18,V=8)
                for s in (-1,1):
                    egg('Blade',x-.64,y+s*.186,-.913,.026,.155,.045,'rim',ry(.318),16,8)
                    egg('Blade / tip',x-.64,y+s*.319,-.913,.02,.033,.029,'cream',ry(.318),14,6)
    with skin(1):
        # The night service passes a star-lit viaduct. Raised train sits above the gold rail.
        box('Night sky',.613,.846,-.739,4.342,1.579,.093,.299,'dark',.038)
        for j in range(11):
            pin(-1.293+j*.352,1.257+sin(j*2.91)*.18,-.804,.02+.011*(j%3),'glow' if j%3==0 else 'gold')
        for j in range(6):
            x=-1.054+j*.656
            arc('Viaduct',x,.226,-.807,.286,.034,.045,pi-.045,'gold',13)
        needle('Rail',.593,.578,-.814,4.129,.067,'cream')
        disk('Station moon',2.216,1.252,-.81,.232,.054,'glow',.018,N=28)
        with rig('LocalTrain',.558,.843,-.876):
            for j in range(3):
                x=.096+j*.594
                box('Night coach',x,.879,-.887,.563,.32,.149,.066,'accent' if j==0 else 'shell',.027,N=3)
                needle('Canopy',x,1.048,-.891,.57,.062,'gold',0,.129)
                for h in [-1,0,1]:
                    X=x+.133*h
                    needle('Warm windows',X,.928,-.964,.094,.108,'glow',0,.019)
                    frame('Coach / reveal',rectangle(X,.928,.113,.13,.026,2),-.972,.038,.016,'shadowBrass',.005,1)
                    needle('Coach / sill',X,.866,-.988,.121,.016,'brightBrass',0,.028)
                for h in [-1,1]:
                    disk('Bogey',x+.158*h,.688,-.923,.088,.093,'gold',.014,N=16)
            box('Steam boiler',-.287,.81,-.918,.354,.218,.164,.079,'accent',.041)
            disk('Smokestack',-.38,1.014,-.89,.083,.232,'gold',.012,'y',16)
            pin(-.42,.809,-1.017,.066,'glow')
            for j in range(3):
                egg('Steam',-.342+j*.182,1.206+.111*j,-.874,.056+.042*j,.063,.061,'cream',.312,N=12,V=6)
        for j in range(3):
            x=-3.896+j*.851
            # The opposed wheels run on a common axle inside the carriage, below the boiler.
            disk('Axle',x,-.842,0,.092,.924,'dark',.019,N=20)
            needle('Load spring',x,-.58,-.248,.143,.629,'rim',0,.311)
            with rig('Wheel'+str(j),x,-.842,.397):
                disk('Rear runner',x,-.842,-.418,.431,.234,'dark',.044,N=36)
                disk('Rear runner face',x,-.842,-.529,.38,.158,'accent',.038,N=36)
                ring('Rear wheel rim',x,-.842,-.606,.325,.029,'gold',N=32,V=6)
                for u in np.arange(5)*tau/5:
                    needle('Balance spoke',x+.196*cos(u),-.842+.196*sin(u),-.62,.211,.044,'gold',u,.046)
                disk('Rear wheel hub',x,-.842,-.637,.119,.116,'gold',.027,N=24)
        with rig('ConnectingRod',-3.051,-.917,.749):
            needle('Trailing rod',-3.045,-.998,-.718,1.839,.089,'steel',0,.067)
            for j in range(3):
                X=-3.896+j*.851
                disk('Runner / pin',X,-.998,-.692,.063,.166,'gold',.011,N=20)
                ring('Runner / oil lip',X,-.998,-.751,.073,.017,'shadowBrass',N=22,V=6)
                pin(X,-.998,-.77,.052,'brightBrass')
        label('042',3.163,.386,-.724,.612,.173,'cream',back=True)

def reef():
    hit('story',-1.186,.766,-1.298,5.007,2.152,.386,0)
    # The wave follows the wide, flat part of the shell, inside the curved edge.
    for j in range(2):
        y=.074+j*.146
        line('Ripples',[(-2.623,y),(-2.111,y+.168,-1.796,y-.229,-1.246,y),(-.889,y+.187,-.451,y-.13,.151,y+.12)],-1.187,.026,'rim' if j==0 else 'detail',7,11)
    for x,y,r in [(-2.981,.466,.214),(-2.803,1.154,.11),(-2.406,1.604,.091),(-1.757,.503,.092),(-1.419,1.374,.071),(-.592,1.778,.112),(.736,.872,.144)]:
        ring('Bubble rim',x,y,-1.204,r,.017,'white' if r<.11 else 'detail',N=24,V=6)
        arc('Pearl',x,y,-1.216,r*.65,.014,.68,1.556,'glow',9)
    with skin(0):
        # Shoal of three little tropical fish. A lower fin, stripes and jointed tails.
        for j,(x,y,r) in enumerate([(-1.182,.927,.473),(-2.214,.906,.336),(-.155,.764,.288)]):
            with rig('Fry'+str(j),x,y,-1.276):
                color=['sun','accent','cream'][j]
                egg('Clownfish',x,y,-1.294,r*.891,r*.578,.101,color,N=22,V=10)
                egg('Dorsal',x-.057*r,y+.483*r,-1.304,.382*r,.185*r,.057,'accent',-.244,N=15,V=6)
                for t in [-1,1]:
                    egg('Band',x+t*r*.267,y,-1.374,.099*r,r*.502,.04,'white' if j!=2 else 'sun',.032*t,N=16,V=8)
                pin(x-.525*r,y+.107*r,-1.384,r*.108,'dark')
                pin(x-.558*r,y+.15*r,-1.429,r*.036,'paper')
                with rig('Caudal'+str(j),x+.773*r,y,-1.29):
                    for t in [-1,1]:
                        # Shape a fish tail from tapered, curved sections.
                        rows=[]
                        for u in np.linspace(0,1,10):
                            cy=y+t*r*(.03+.302*u**1.4)
                            dy=r*(.049+.122*sin(pi*u)**.85-.031*u)
                            rows.append([(x+r*(.728+.628*u),cy+dy*cos(v),-1.304+(.065-.054*u)*sin(v)) for v in np.arange(12)*tau/12])
                        put('Caudal / folded fin',color,rows,grid(10,12)+[tuple(range(11,-1,-1)),tuple(range(108,120))])
                        pipe('Caudal / ray',[(x+r*(.728+.628*u),y+t*r*(.03+.302*u**1.4),-1.368+.054*u) for u in np.linspace(.09,.908,8)],.009,'cream' if j!=2 else 'sun',6)
        for j in range(4):
            a=(j-1.5)*.43
            egg('Eelgrass',.324+.153*j,.309+.09*(j%2),-1.201,.065,.148+.052*(j%2),.042,'rim' if j%2 else 'detail',-a,N=14,V=7)
    with skin(1):
        for j,(x,y,r) in enumerate([(-1.125,1.233,.494),(-2.214,.932,.316),(.026,1.091,.342)]):
            with rig('Medusa'+str(j),x,y,-1.288):
                p=bez([(x-r,y),(x-r,y+1.138*r,x+r,y+1.138*r,x+r,y),(x+.426*r,y-.247*r,x-.354*r,y-.258*r,x-r,y)],11)
                plate('Veiled bell',p,-1.284,.131,'accent' if j!=1 else 'sun',.054)
                egg('Medusa / dark seat',x,y+.245*r,-1.346,r*.507,r*.342,.027,'rim',N=20,V=8)
                egg('Luminous organ',x,y+.245*r,-1.362,r*.403,r*.253,.031,'glow',N=18,V=8)
                for h in (-1,0,1):
                    X=x+h*.464*r
                    disk('Medusa / recess',X,y-.024,-1.395,r*.108,.028,'dark',.006,N=14)
                    egg('Medusa / lamp',X,y-.024,-1.409,r*.074,r*.074,.014,'wick',N=12,V=6)
                for a in [-1,1]:
                    line('Filament',[(x+a*.645*r,y),(x+a*.639*r,y+.605*r,x,y+.811*r)],-1.337,.012,'cream',6,8)
                for t in [-1,0,1]:
                    xx=x+t*.486*r;yy=y-r*(1.245-.189*abs(t))
                    line('Jelly fringe',[(xx,y-.022),(xx-r*.406,y-r*.578,xx+r*.384,y-r*.871,xx,yy)],-1.29,.022,'detail',7,12)
                    pin(xx,yy,-1.295,.036,'glow')
                egg('Halo',x,y-.025,-1.356,r*.947,r*.134,.042,'detail',N=24,V=8)
        for x,y in [(-3.257,.857),(-2.158,1.406),(-.538,.795),(.911,1.29)]:
            star('Phosphor',x,y,-1.212,.082,'glow',4,.273)

def proof():
    hit('story',-.419,.68,-1.104,6.733,1.629,.31)
    for j in range(6):needle('Air grille',2.384+j*.277,.717,-.903,.132,.798,'rim',-.39,.071)
    x=-1.146
    box('Composing bed',x,.68,-.916,5.216,1.408,.179,.111,'rim',.041)
    for k in [-1,1]:
        needle('Rack',x,.684+k*.574,-1.018,4.943,.059,'steel',0,.059)
        bolt(x+2.437*k,.669,-1.013,.072,-1)
    with skin(0):
        # A little front page, chased by a magnifying glass.
        box('Gazette',x,.684,-1.011,4.382,.984,.058,.047,'paper',.017)
        label('EXTRA',x+1.276,.914,-1.048,1.376,.323,'dark',back=True)
        needle('Rule',x,.689,-1.054,4.147,.032,'accent')
        for j in range(6):
            for n in range(4):
                needle('Lead',-2.829+j*.683,.587-.089*n,-1.052,.619 if n!=3 else .39,.031,'dark' if j!=2 else 'accent')
        for j in range(4):
            needle('Headlines',x-.243,.787+.097*j,-1.052,1.169,.044,'dark')
        for j,col in enumerate(['accent','detail','rim','mint']):
            box('Registration',x-1.914+.28*j,.927,-1.055,.232,.299,.022,.025,col,.006,N=2,S=1)
        x=-.724;y=.727
        with rig('Loupe',x,y,-1.202):
            needle('Loupe grip',x-.471,y+.394,-1.182,.564,.128,'accent',-.676,.137)
            collar('Magnifier rim',x,y,-1.167,.475,.103,.112,'dark',.022,N=52)
            # A stepped retaining ring with two opposing spanner slots.
            for a in (.326,pi+.326):
                t=np.linspace(a+.059,a+pi-.059,36)
                q=[(x+r*cos(ti),y+r*sin(ti)) for r,ts in ((.449,t),(.36,t[::-1])) for ti in ts]
                plate('Loupe / slotted retainer',q,-1.228,.033,'gold',.007,2)
            ring('Loupe / lens bed',x,y,-1.146,.371,.026,'boardInk',N=44,V=6)
            egg('Reading glass',x,y,-1.184,.389,.389,.054,'lens',N=44,V=12)
            arc('Lens glint',x,y,-1.224,.28,.012,.51,1.325,'paper',14)
        # The rear ribbon spool and ink selector.
        disk('Ink knob',1.81,.702,-.93,.255,.166,'dark',.023,N=26)
        for j,col in enumerate(['coral','black']):needle('Ink set',1.822,.657+j*.113,-1.018,.259,.101,col,0,.028)
    with skin(1):
        # A sliding drafting triangle with registration circles and a fine plotting grid.
        for j in range(17):
            needle('Grid',x-2.102+j*.263,.681,-1.019,.01,.942,'steel',0,.019)
        for j in range(5):needle('Grid',x,.248+j*.213,-1.019,4.44,.012,'steel',0,.019)
        for j in range(29):
            length=.089 if j%4 else .179
            needle('Graduation',x+2.193-j*.156,.165+.5*length,-1.051,.023,length,'cream')
        for j,(xx,yy,r) in enumerate([(-2.375,.751,.336),(-1.314,.623,.219),(-.416,.834,.273),(.358,.746,.148)]):
            ring('Alignment',xx,yy,-1.056,r,.022,'detail' if j%2 else 'glow',N=24,V=6)
            pin(xx,yy,-1.071,.034,'cream')
        with rig('Compass',x,.696,-1.153):
            # The datum sits above the alignment circles. Inner bevel faces
            # outwards toward the viewer, opening the triangle on the near side.
            p=clean(rounded([(x-.508,.212),(x+.554,.212),(x-.508,1.255)],.213,6))
            off=outward(p)[1]
            levels=[]
            for inset,z in [(.012,-1.094),(.114,-1.094),(.114,-1.149),(.076,-1.194),(.009,-1.194),(0,-1.178),(0,-1.108)]:
                levels.append(np.column_stack((p-off*inset,np.full(len(p),z))))
            put('Set square','accent',levels,grid(len(levels),len(p),True))
            needle('Indicator',x-.409,1.232,-1.168,.291,.181,'detail',0,.137)
            for j in range(10):
                needle('Gauge marks',x-.356+.072*j,.249,-1.2,.014,.043 if j%2 else .064,'paper',0,.014)
            needle('Square / guide line',x-.465,.692,-1.201,.019,.644,'inkBlue',0,.015)
        for j,col in enumerate(['mint','accent','gold']):pin(1.818,.448+j*.243,-.913,.085,col)
        # The top of the architect's rule, at the actual pitch of the lip.
        for j in range(23):box('Ruler tick',1.921+.126*j,2.991+.00252*j,.461,.031,.026,.421 if j%5==0 else .222,.009,'cream',.006,.02,N=2,S=1)
        needle('Inlaid tape',3.372,3.018,-.224,2.918,.022,'accent',.02,.073)

def darkroom():
    hit('story',1.788,.68,-1.312,4.653,1.821,.386)
    for y in (.221,.989):
        disk('Door latch',-.478,y,-1.069,.128,.158,'gold',.025,N=18)
        needle('Screw',-.478,y,-1.154,.132,.037,'dark',.536)
    box('Back frame',1.468,.642,-1.066,3.28,1.631,.166,.197,'shell',.046)
    frame('Finder trim',rectangle(1.468,.642,3.169,1.519,.164),-1.152,.086,.036,'gold',.011)
    box('Glass negative',1.468,.642,-1.127,3.097,1.443,.118,.134,'dark',.047)
    # Lever and thumbwheel remain out of the glass viewing area.
    disk('ASA',3.738,.777,-1.169,.398,.279,'shell',.068,N=38)
    ring('ASA trim',3.738,.777,-1.303,.32,.018,'gold',N=36)
    for j in range(25):
        t=j*tau/25
        needle('Wheel knurling',3.738+.389*cos(t),.777+.389*sin(t),-1.179,.04,.035,'gold' if j%5==0 else 'dark',t,.167)
    label('ISO',3.738,.778,-1.316,.391,.117,'cream',back=True)
    label('FILM',3.742,.097,-1.046,.539,.131,'gold',back=True)
    with skin(0):
        # A mechanical eclipse sweeps across an arched night panorama.
        x,y=1.476,.709
        disk('Moon glass',x,y,-1.209,.461,.054,'glow',.021,N=52)
        for u,v,r in [(.246,-.104,.093),(.17,-.235,.053),(.331,.088,.041),(-.215,-.212,.059),(.002,.208,.081),(-.126,.293,.037),(-.258,.057,.042)]:
            disk('Moon / crater floor',x+u,y+v,-1.237,r,.006,'glaze',.002,N=20,S=1)
            arc('Moon / crater rim',x+u,y+v,-1.238,r,.005,.626,3.181,'steel',10)
            arc('Moon / crater shade',x+u,y+v,-1.237,r*.86,.004,3.51,5.719,'alloy',9)
        ring('Ephemeris',x,y,-1.202,.546,.013,'gold',N=52,V=6)
        for j in range(15):
            a=tau*j/15
            needle('Hour markers',x+cos(a)*.607,y+sin(a)*.607,-1.223,.067,.018,'gold',a)
        with rig('ShadowDisk',x,y,-1.277):
            lathe('Earth shadow',x-.138,y+.086,-1.272,[(-.022,.363),(-.019,.384),(-.004,.417),(.005,.417),(.013,.383),(.014,.361)],'felt',N=60)
            ring('Shadow / bevel',x-.138,y+.086,-1.293,.357,.007,'alloy',N=44,V=6)
        for xx,yy,r in [(.233,.679,.138),(.53,1.079,.093),(.681,.453,.053),(2.269,.711,.121),(2.591,1.044,.066),(2.761,.456,.087)]:
            star('Polaris',xx,yy,-1.207,r,'steel',4,.289)
        for n in [-1,1]:
            pts=[(x+n*u,v) for u,v in [(.035,.036),(.468,.285),(.727,.191),(1.067,.432),(1.463,.331),(1.463,.031)]]
            plate('Ridges',pts,-1.321,.034,'alloy',.006,1)
            line('Ridgeline',pts[:5],-1.341,.01,'gold')
        for j in range(2):
            box('Exposure lamp',3.651+j*.159,1.377,-1.061,.097,.071,.068,.035,'glow' if j else 'accent',.021,N=2)
    with skin(1):
        # A real sliding dark slide crosses a landscape made of overlapping veneer layers.
        for j in range(16):
            for y in (.037,1.231):
                needle('Sprocket',.106+j*.182,y,-1.198,.109,.059,'gold')
        disk('Sun',1.731,.79,-1.229,.318,.065,'glow',.022,N=40)
        for j in range(2):
            pts=[(.092,.181)]+[(.092+k*.196,.564+.242*cos(k*1.27+1.98*j)-.154*j) for k in range(15)]+[(2.836,.181)]
            from craft import diagonal
            diagonal(plate('Dusk hills',pts,-1.287-.061*j,.045,'walnut' if j==0 else 'rosewood',.01,2),.331 if j==0 else -.653,.91)
            line('Warm edges',pts[1:-1],-1.313-.061*j,.012,'gold',6)
        for j in range(5):
            needle('Lake',.746+.409*j,.244+.063*(j%2),-1.379,.328 if j!=3 else .503,.027,'cream')
        for s in [-1,1]:
            needle('Dark slide / fixed rail',1.468,.642+.598*s,-1.432,3.037,.059,'shadowBrass',0,.178)
            needle('Dark slide / cap',1.468,.642+.581*s,-1.532,3.037,.089,'brightBrass',0,.035)
        with rig('DarkSlide',.389,.641,-1.447):
            box('Slide',.389,.641,-1.455,.604,1.099,.069,.046,'rim',.021)
            for j in range(5):needle('Pleat',.169+j*.109,.641,-1.497,.046,.944,'detail')
            needle('Carrier',.679,.642,-1.462,.076,1.106,'gold',0,.084)
            pin(.672,.626,-1.513,.066,'cream')

def garden():
    hit('story',.495,.252,-.692,6.893,1.316,.463)
    line('Gold thread',[(-2.641,-.408),(-2.172,-.603,-.75,-.391,.237,-.639),(1.427,-.862,2.932,-.697,3.617,-.183)],-.57,.021,'gold',6,23)
    for x,y in [(3.17,.069),(-2.253,.697)]:
        disk('Tie clasp',x,y,-.609,.314,.147,'gold',.029,N=36)
        disk('Enamel',x,y,-.673,.253,.102,'shell',.029,N=36)
        star('Flower fastener',x,y,-.721,.171,'accent',5,.614)
    with skin(0):
        # A spray of applied gold twig and porcelain blossoms on lacquer.
        line('Plum branch',[(2.893,.01),(1.626,-.42,.118,-.391,-.783,.332),(-1.229,.704,-1.361,1.084,-1.729,1.206)],-.617,.045,'gold',8,12)
        line('Second branch',[(-.521,.156),(-1.234,.093,-1.416,-.16,-1.896,-.1)],-.618,.034,'gold',8,11)
        for x,y,r in [(-1.372,.844,.364),(-.661,.225,.196),(-1.724,-.071,.242),(.118,-.219,.229),(2.341,-.187,.191)]:
            for j in range(5):
                t=j*tau/5
                egg('Camellia',x+r*.612*cos(t),y+r*.612*sin(t),-.689,r*.632,r*.381,.076,'shell' if j%2 else 'accent',t,14,7)
            pin(x,y,-.762,.069,'gold')
        for x,y,t in [(-1.23,.316,.779),(-.774,.62,.349),(.323,.031,.37),(1.954,.097,.723),(2.084,-.401,-.364)]:
            egg('Leaf',x,y,-.632,.224,.082,.047,'detail',t,N=16,V=6)
            needle('Inlaid vein',x,y,-.681,.304,.019,'gold',t,.017)
        x=1.119;y=-.093;z=-.778
        with rig('Butterfly',x,y,z):
            egg('Butterfly',x,y,z,.058,.211,.047,'dark',N=14,V=7)
            for q in [-1,1]:
                line('Feelers',[(x,y+.16),(x+q*.042,y+.316,x+q*.162,y+.322)],z,.012,'gold',6,8)
                with rig('Lep'+str(q),x,y,z):
                    for a,b,h,w,m in [(.241,.101,.193,.341,'sun'),(.168,-.113,.142,.188,'cream')]:
                        egg('Porcelain wing',x+q*a,y+b,z,w,h,.043,m,.623*q*(1 if b>0 else -1),N=22,V=8)
                        # Cloisonné cells rotate about the original wing root.
                        with swing(x+q*a,y+b,z,.623*q*(1 if b>0 else -1)):
                            X=x+q*(a+.274*w);Y=y+b
                            rx0=.46*w;ry0=.525*h
                            t=np.arange(24)*tau/24
                            oval=[(X+q*rx0*cos(u),Y+ry0*sin(u),z-.044+.009*cos(u)) for u in t]
                            pipe('Wing / gold cell',oval,.011,'gold',6,True)
                            egg('Wing / glaze',X,Y,z-.037,.97*rx0,.95*ry0,.012,'rim' if b>0 else 'silkPink',N=24,V=6)
                            pin(X+q*.012,Y+.006,z-.051,.035 if b>0 else .021,'shell')
    with skin(1):
        # One folded crane. Separate root, wings, feather inlays and a bright red cap.
        a=[(-1.722,1.438),(-1.22,.923),(-.744,.621),(.212,-.149)]
        for u,v in zip(a,a[1:]):
            line('Bamboo culm',[u,v],-.641,.071,'detail',8)
            needle('Bamboo node',*v,-.701,.206,.065,'gold',.808,.051)
        for j,(x,y,t) in enumerate([(-1.67,.622,.547),(-1.422,.429,1.231),(-.593,.93,-1.12),(-.964,.158,.976),(.017,.405,-.847),(-.563,-.068,.046)]):
            egg('Painted leaf',x,y,-.644,.348,.077,.041,'detail' if j%2 else 'shell',t,N=14,V=6)
            needle('Cut stalk',x,y,-.68,.51,.013,'gold',t,.018)
        disk('Moon',2.061,-.074,-.607,.282,.053,'cream',.017,N=32)
        x=1.183;y=-.079
        with rig('Crane',x,y,-.798):
            def fold(n,p,z,m):
                return plate(n,vec(p)+vec([x,y]),z,.044,m,.006,1)
            fold('Tail',[(-.268,-.153),(-.955,.257),(-.268,.059),(.203,.106)],-.795,'paper')
            fold('Breast',[(-.271,-.155),(.333,-.203),(.535,.14),(-.269,.064)],-.836,'cream')
            fold('Neck',[(.322,-.18),(.761,.368),(.682,.463),(.314,.119)],-.824,'paper')
            fold('Beak',[(.592,.357),(1.008,.188),(.753,.423),(.669,.471)],-.875,'gold')
            pin(x+.712,y+.412,-.888,.058,'coral')
            def pleated(peak,A,B,d,upper):
                # Each panel has its own planar normal. The adjacent facets
                # share exact crease points, and return paper under the tip.
                T=vec((x+peak[0],y+peak[1],d-.033))
                edge=[(x+A[0]*(1-u)+B[0]*u,y+A[1]*(1-u)+B[1]*u,d+dz)
                      for u,dz in [(0,0),(.31,-.084),(.57,.013),(.78,-.05),(1,0)]]
                for j,(a,b) in enumerate(zip(edge,edge[1:])):
                    f=vec([T,a,b] if upper else [T,b,a])
                    for offset,material in [(0,('accent','detail','paper','shell')[j] if upper else ('paper','cream','white','paper')[j]),(.017,'paper')]:
                        v=T+(f-T)*(.989 if offset else 1)
                        v+=vec([0,0,offset])
                        put('Crane / folded stock',material,np.vstack((v,v+[0,0,.016])),
                            [(2,1,0),(3,4,5),*grid(2,3)])
            with rig('Quill',x,y,-.919):
                pleated((-.30,.698),(-.176,-.029),(.327,.015),-.918,True)
            with rig('Underwing',x,y,-.795):
                pleated((-.51,-.481),(-.212,.047),(.323,.063),-.782,False)
        for j in range(3):needle('Current',1.556+.376*j,-.441+.078*(j%2),-.605,.268,.026,'gold')

def airwaves():
    hit('story',1.008,.497,-1.29,5.935,2.069,.432)
    with skin(0):
        box('Back cover',.257,.484,-1.011,3.685,2.102,.194,.316,'rim',.064)
        box('Speaker cloth',.257,.484,-1.143,3.336,1.819,.186,.281,'weave',.068)
        for j in range(10):
            x=-1.134+j*.302
            needle('Veneer',x,.491,-1.242,.088,1.818,'walnut',0,.115)
        disk('Label',.199,.509,-1.325,.481,.095,'accent',.031,N=44)
        ring('Lettering surround',.199,.509,-1.381,.421,.022,'gold',N=40)
        label('FM',.199,.509,-1.38,.557,.326,'cream',back=True)
        # Long, curved dial glass with index and two knurled tuner knobs.
        x=3.286;y=.896
        box('Dial rim',x,y,-1.092,2.124,.873,.187,.174,'walnut',.05)
        box('Dial well',x,y,-1.172,1.98,.695,.133,.11,'dark',.028)
        for j in range(29):needle('Frequency scale',x-.87+.062*j,y+.108,-1.248,.018,.191 if j%7==0 else .092,'cream')
        label('108    96    88',x,y-.131,-1.261,1.573,.138,'glow',back=True)
        with rig('Tuner',x,y,-1.284):
            needle('Index',x,y,-1.305,.042,.528,'coral',0,.023)
            pin(x,y+.241,-1.32,.034,'cream')
            needle('Index / return',x,y-.245,-1.322,.088,.025,'gold')
        # Convex crystal with a rolled shoulder. Independent index rail
        # falls between the painted scale and the inside of the crystal.
        frame('Dial / bezel',rectangle(x,y,2.042,.73,.121),-1.285,.153,.055,'shadowBrass',.012)
        frame('Dial / edging',rectangle(x,y,1.965,.656,.099),-1.358,.025,.025,'brightBrass',.008)
        p=rectangle(x,y,1.945,.63,.092)
        panels=[np.column_stack((p*[f,f]+[x*(1-f),y*(1-f)],np.full(len(p),-1.354-.082*(1-f*f)))) for f in (1,.94,.82,.69,.54,.38,.22)]
        faces=grid(len(panels),len(p))
        faces.extend(tuple(q+6*len(p)) for q in tri(p))
        put('Acrylic dial','clear',panels,[q[::-1] for q in faces])
        for j in range(2):
            X=x-.496+.992*j;y=-.068
            with rig('Bak'+str(j),X,y,-1.109):
                disk('Volume',X,y,-1.115,.354,.273,'rim',.068,N=40,S=4)
                disk('Brass cap',X,y,-1.219,.289,.169,'gold',.055,N=36)
                ring('Index ring',X,y,-1.304,.23,.014,'cream',N=32)
                needle('Pointer',X,y+.163,-1.306,.049,.167,'rim')
    with skin(1):
        # A tape cassette with a continuous belt on two spindles.
        box('Tape deck',.455,.481,-1.093,3.913,2.218,.244,.218,'rim',.067)
        frame('Deck inlay',rectangle(.455,.481,3.741,2.039,.177),-1.219,.067,.047,'sun',.014)
        box('Cassette',.455,.548,-1.239,3.473,1.61,.135,.244,'dark',.054)
        for j in range(2):
            x=-.447+1.811*j;y=.574
            disk('Tape',x,y,-1.348,.664,.081,'seam',.017,N=38)
            ring('Spindle light',x,y,-1.412,.598,.023,'detail' if j==0 else 'accent',N=36,V=6)
            for k in range(4):
                ring('Cassette / tape winding',x,y,-1.39,.21+.061*k,.008,'weave','z',54,5)
            with rig('Cassette'+str(j),x,y,-1.417):
                # Each opening is part of the plate boundary. Front and
                # rear annuli share six rolled edges with their side walls.
                levels=[(-1.475,.013),(-1.472,.005),(-1.465,0),(-1.412,0),(-1.403,.005),(-1.4,.013)]
                def outline(bevel):
                    edge=[ellipse(x,y,.437-bevel,N=48)]
                    for a in np.arange(5)*tau/5:
                        edge.append(ellipse(x+.275*cos(a),y+.275*sin(a),.089+bevel,N=20)[::-1])
                    return np.vstack(edge)
                points=outline(.013)
                ends=np.array([48,68,88,108,128,148],np.uint32)
                f=triangulate_float64(points,ends).reshape(-1,3).astype(int)
                fs=[tuple(q) for q in f[:,::-1]]+[tuple(q) for q in f+5*len(points)]
                layers=[np.column_stack((outline(b),np.full(len(points),depth))) for depth,b in levels]
                for n in range(5):
                    lo=0
                    for hi in ends.tolist():
                        for i in range(lo,hi):
                            u=i+n*len(points);v=(i+1 if i+1<hi else lo)+n*len(points)
                            fs.append((u,v,v+len(points),u+len(points)))
                        lo=hi
                put('Hub / five pierced windows','shell',layers,fs)
                ring('Hub / outer rail',x,y,-1.476,.405,.009,'brushed',N=42,V=6)
                ring('Drive',x,y,-1.481,.14,.025,'gold',N=28,V=6)
                star('Drive pin',x,y,-1.492,.115,'glow',6,.628)
        for y in [-.098,1.243]:needle('Tape',.451,y,-1.407,1.813,.037,'gold')
        for j in range(4):needle('Indicator',.304+.104*j,.56,-1.384,.048,.288-.075*(j%2),'accent' if j==3 else 'glow')
        box('Cover',.455,.551,-1.559,3.414,1.602,.098,.211,'lens',.043)
        for j in range(2):
            x=2.952+.813*j
            needle('Track',x,.478,-1.038,.194,1.559,'rim',0,.093)
            for h in range(9):needle('Gain',x+.233,-.175+h*.16,-1.028,.111 if h%2==0 else .062,.021,'detail',0,.07)
            with rig('Fader'+str(j),x,.476,-1.119):
                box('Mix fader',x,.476,-1.139,.428,.279,.192,.064,'detail' if j==1 else 'accent',.041)
                needle('Line',x,.476,-1.237,.302,.049,'rim')

def mount(i):
    (postal,reef,proof,darkroom,garden,airwaves)[i]()
