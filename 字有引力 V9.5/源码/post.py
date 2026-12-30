from shapes import *
def pilot(x,y,z):
    with rig('Pilot',x,y,z):
        # Soft vinyl rabbit, oversize pilot's headset and pressure suit.
        egg('Flight suit',x,y-.315,z+.098,.339,.24,.168,'accent')
        egg('Bib',x,y-.293,z+.207,.185,.18,.085,'cream')
        for s in (-1,1):
            with rig('EarL' if s<0 else 'EarR',x+s*.201,y+.265,z+.095):
                egg('Ear',x+s*.225,y+.406,z+.084,.119,.254,.09,'cream',-s*.182)
                egg('Inner ear',x+s*.229,y+.427,z+.145,.063,.179,.041,'rose',-s*.182)
        with skin(1):
            egg('Conductors cap',x,y+.372,z+.184,.325,.136,.276,'shell',-.098,N=28,V=12)
            egg('Peak',x,y+.316,z+.339,.308,.041,.222,'dark',-.112,N=26,V=10)
            star('Cap badge',x-.01,y+.389,z+.457,.082,'gold',5)
            for s in [-1,1]:ring('Spectacles',x+s*.131,y+.109,z+.474,.113,.012,'gold',N=26,V=6)
            line('Bridge',[(x-.035,y+.119),(x,y+.146,x+.044,y+.116)],z+.478,.015,'gold')
        egg('Mimi',x,y+.071,z+.131,.478,.361,.322,'cream',N=40,V=23)
        for s in (-1,1):
            eyex=x+s*.138
            egg('Obsidian eye',eyex,y+.094,z+.439,.05,.064,.025,'black',N=18,V=9)
            egg('Glint',eyex-.014,y+.122,z+.46,.015,.017,.009,'white',N=10,V=5)
            egg('Blush',x+s*.266,y-.012,z+.387,.077,.036,.02,'rose',(0,s*.37,0),N=16,V=8)
            for j in [-1,1]:
                line('Freckle',[(x+s*.266+.023*j-.002,y-.022),(x+s*.266+.023*j+.009,y-.003)],z+.408,.0055,'coral')
            egg('Earphone',x+.444*s,y+.08,z+.122,.156,.203,.155,'rim')
            egg('Ear cup',x+.493*s,y+.093,z+.181,.142,.186,.151,'accent')
            disk('Headphones',x+.493*s,y+.106,z+.307,.122,.032,'gold',.011,N=28)
            disk('Cushion',x+.493*s,y+.106,z+.327,.093,.029,'accent',.01,N=24)
            star('Badge',x+.493*s,y+.106,z+.35,.077,'cream',5,.54)
            egg('Mitten',x+s*.288,y-.308,z+.275,.117,.102,.108,'cream')
            egg('Bow',x+s*.063,y-.227,z+.32,.076,.052,.031,'coral',s*.18,N=16,V=8)
        pin(x,y-.226,z+.36,.039,'sun')
        egg('Button nose',x,y+.04,z+.456,.032,.021,.019,'dark',N=14,V=7)
        line('Smile',[(x-.061,y+.015),(x-.041,y-.023,x,y+.009),(x+.032,y-.023,x+.063,y+.015)],z+.453,.011,'black')
        line('Headset',[(x-.511,y+.016),(x-.426,y-.188,x-.217,y-.111)],z+.398,.018,'dark')
        egg('Microphone',x-.218,y-.109,z+.407,.058,.037,.031,'alloy',N=16,V=7)
    box('Console',x,y-.498,z+.207,.832,.163,.165,.068,'gold',.035)
    box('Console screen',x,y-.494,z+.299,.702,.115,.051,.056,'screen',.021)
    for j in range(9):
        box('Level',x+.054*(j-4),y-.494,z+.327,.019,.026+(4-abs(j-4))*.015,.013,.007,'glow' if j%2 else 'sun',.004,N=1,S=1)
def cabin(x,y):
    disk('Mount',x,y,.82,1.187,.27,'dark',.064,N=72,S=3)
    ring('Rim seam',x,y,.947,1.127,.048,'gold',N=72)
    with rig('Rotor',x,y,.986):
        collar('Flywheel',x,y,.987,1.103,.226,.202,'rim',.042,N=72)
        ring('Postal ring',x,y,1.09,.933,.027,'gold',N=64)
        for j in range(48):
            t=j*tau/48;a=x+1.009*cos(t);b=y+1.009*sin(t)
            if j%6==0:
                disk('Stop',a,b,1.09,.081,.034,'gold',.008,N=16)
                disk('Peg',a,b,1.111,.049,.028,'accent',.009,N=16)
                pin(a,b,1.131,.031,'cream')
            else:box('Tick',a,b,1.087,.072 if j%3==0 else .04,.019,.015,.009,'cream' if j%3 else 'sun',.004,rot=t,N=1,S=1)
    disk('Inset',x,y,.97,.89,.11,'dark',.033,N=72)
    ring('Crown',x,y,1.061,.851,.044,'cream',N=64)
    ring('Ferrule',x,y,1.088,.794,.017,'gold',N=72)
    for X,Y,R in [(-.538,.373,.092),(.554,-.277,.057),(.491,.451,.062),(-.618,-.216,.042)]:
        star('Constellation',x+X,y+Y,1.044,R,'sun',4,.51)
    for j in range(16):pin(x+.749*cos(j*tau/16),y+.749*sin(j*tau/16),1.029,.016,'cream')
    pilot(x,y+.008,1.033)
def wheel():
    # A round die hangs outside the keel. It can be inspected from either side.
    x=-3.17;y=.714;z=.717
    for s in [-1,1]:
        disk('Engine',x,y,.092*s,1.524,1.235,'rim',.12,N=84,S=5)
        disk('Shoulder',x,y,.656*s,1.452,.154,'dark',.057,N=84,S=4)
    st=len(parts)
    cabin(x,y)
    for q in parts[st:]:
        q['v']=(q['v']-[x,y,.739])*1.246+[x,y,.674]
    for k in ['Pilot','EarL','EarR','Rotor']:
        parent,pos=pivots[k];pivots[k]=(parent,((vec(pos)-[x,y,.739])*1.246+[x,y,.674]).tolist())
    disk('Seal',x,y,-.806,1.358,.158,'gold',.055,N=80)
    disk('Enamel',x,y,-.889,1.241,.169,'accent',.046,N=76)
    ring('Disk',x,y,-.984,1.137,.048,'cream',N=76)
    for k in range(36):
        a=k*tau/36
        box('Slot',x+1.029*cos(a),y+1.029*sin(a),-.98,.089 if k%3 else .166,.033,.025,.015,'gold',.009,a,N=2,S=1)
    with skin(0):
        star('Postal star',x,y,-1.01,.802,'cream',5,.546)
        star('Postal star',x,y,-1.046,.473,'accent',5,.55)
    with skin(1):
        disk('Watch',x,y,-.993,.892,.129,'dark',.023,N=60)
        arc('Crescent',x+.141,y+.139,-1.056,.571,.082,1.61,4.93,'sun',36)
        star('Midnight',x+.281,y+.17,-1.087,.284,'cream')
def streamline():
    p=rounded([(-3.653,1.609),(-1.19,2.029),(2.95,2.376),(3.741,2.225),(4.303,1.727),(4.519,.483),(4.542,.103),(3.236,-.448),(1.624,-.463),(-1.349,-.542),(-3.659,-.302)],
      [.365,.437,.494,.381,.409,.442,.189,.408,.396,.44,.174],9)
    plate('Aero chassis',p,0,1.318,'rim',.118,6)
    q=clean(p);n=outward(q)[1]
    for s in [-1,1]:
        plate('Ceramic fascia',q-n*.168,.619*s,.174,'shell',.073,4)
        line('Flight line',[(-1.921,-.317),(.513,-.294),(2.47,-.249)],s*.703,.027,'accent')
        line('Wing stripe',[(-1.523,1.787),(.867,1.992),(2.919,2.147)],s*.704,.023,'gold',7)
        for j in range(6):
            box('Air mail',2.152+j*.164,1.934+.01*j,s*.707,.091,.181,.023,.021,'accent' if j%2==0 else 'rim',.009,-.549,N=2)
        for x,y in [(3.933,1.552),(2.783,.049),(-1.311,-.128)]:
            bolt(x,y,s*.713,.059,s)
    # The miniature on this side is built as a separate assembly in cameos.py.
    for j in range(9):
        box('Puncture',2.934+.238*(j%3),.746+.22*(j//3),-.718,.152,.098,.064,.049,'dark',.015,.435)
    for j in range(5):box('Heat fin',-.745+j*.192,2.055+.018*j,0,.08,.108,.664,.034,'gold',.018,.088,N=3)
    # An integral sloping grip with an old stamp dispenser for a loading hatch.
    x=3.972;y=-1.027
    hand(x,y,1.952,2.944,.512,.816)
    with swing(x,y,0,.512):
        t=rounded([(x-1.087,y+1.467),(x+1.006,y+1.645),(x+1.028,y-1.434),(x-1.024,y-1.39)], [.147,.284,.264,.156],8)
        plate('Mailbox',t,0,1.233,'rim',.085,5)
        footer=rounded([(x-.914,y+ .62),(x+.878,y+1.114),(x+.873,y-1.248),(x-.874,y-1.248)],.166,7)
        for s in (1,-1):
            plate('Handle side',footer,.59*s,.161,'shell',.066,4)
            p=rounded([(x-.697,y+.342),(x+.708,y+.761),(x+.708,y-1.089),(x-.697,y-1.089)],.134,6)
            plate('Rubber letterbox',p,s*.675,.136,'grip',.043,4)
            box('Posting slot',x,y-.225,.739*s,1.137,.659,.084,.126,'dark',.031)
            for k in [-1,1]:
                for j in range(4):
                    pin(x+k*.471,y-.375+.102*j,s*.783,.028,'gold')
            with skin(0):
                if s==1:envelope(x,y-.233,.794,.702,'cream','accent')
                else:star('Envelope seal',x,y-.235,-.792,.262,'sun',5)
            with skin(1):
                p=rectangle(x,y-.215,.742,.424,.067)
                plate('Ticket',p,s*.804,.043,'cream',.014)
                label('042',x-.065,y-.213,s*.828,.327,.178,'dark',back=s<0)
                for j in range(4):pin(x+.22,y-.346+.074*j,.831*s,.019,'dark')
            box('Intake window',x,y-.219,s*.827,1.057,.589,.123,.103,'glaze',.047)
            for j in range(2):box('Inset',x,y-.743-j*.139,s*.753,1.108,.056,.04,.026,'gold',.016)
        box('Ribbed heel',x,y-1.372,0,1.861,.209,1.204,.095,'rim',.059)
        for j in range(7):box('Lock teeth',x+(j-3)*.194,y-1.476,0,.079,.07,.714,.034,'accent',.023,N=2)
    rail=rounded([(-1.6,-.368),(-.958,-1.623),(3.561,-1.662),(3.635,-1.925),(-1.136,-1.905),(-1.885,-.381)],[.085,.148,.1,.082,.212,.103],6)
    plate('Letter chute',rail,0,.555,'rim',.056)
    for s in [1,-1]:
        line('Letter chute trim',[(-1.644,-.621),(-1.16,-1.746),(-.942,-1.779),(2.917,-1.797)],s*.278,.021,'gold')
    action(1.752,-.401,1.035,0)
def ticket():
    # Scooped slot, a belt with stamp perforations, a miniature letter that advances at accents.
    box('Belt',.638,.055,.738,3.677,.291,.123,.141,'rim',.043)
    box('Band',.638,.055,.808,3.484,.164,.074,.076,'dark',.029)
    for j in range(23):
        box('Pitch mark',-.941+j*.143,.051,.851,.03,.086 if j%4==0 else .044,.018,.014,'gold',.005,N=1,S=1)
    with rig('Stamp',1.926,.053,.887):
        envelope(1.926,.053,.893,.528,'cream','accent',-.023)
    shapeWindow(rectangle(.397,1.001,3.442,1.262,.259,9),.397,1.001,.706,3.442,1.262,'box',.259,.121,('rim','gold','dark'))
    # Physical monitor key occupies the original vent recess.
    display(2.791,.364,.703,.621,.38,.096,'rim','gold')
    x=3.53;y=1.056
    disk('Rotary pin',x,y,.751,.592,.156,'rim',.057,N=56)
    ring('Turn collar',x,y,.813,.518,.034,'gold',N=56)
    with rig('Dial',x,y,.854):
        disk('Stamp',x,y,.892,.462,.195,'accent',.049,N=52)
        disk('Emblem',x,y,.979,.393,.066,'cream',.026,N=48)
        box('Locking handle',x,y,1.048,.985,.151,.161,.07,'accent',.057,.145)
        for j in [1,-1]:pin(x+j*.373,y+j*.052,1.127,.039,'gold')
        with skin(0):star('Post mark',x,y+.204,1.021,.092,'rim',5)
        with skin(1):label('PM',x,y-.208,1.021,.186,.103,'dark',-.014)
    knob(x,y,1.167,.56)
def wings():
    X=-2.386;Y=2.363
    p=bez([(-3.907,1.516),(-3.098,2.672,-2.38,2.142,-1.091,2.692),(-.644,2.881,-.492,3.001,-.259,3.054),(-.072,3.128,.051,3.023,-.052,2.823),(-.267,2.384,-.501,2.174,-1.205,1.762),(-2.1,1.496)],12)
    start=len(parts)
    plate('Comet',p,0,.579,'rim',.081,5)
    a=clean(p);d=outward(a)[1]
    for s in [1,-1]:
        plate('Comet enamel',a-d*.091,s*.244,.179,'accent',.052)
        line('Pinstripe',[(-2.347,2.016),(-1.363,2.212,-.537,2.505,-.166,2.937)],s*.335,.039,'gold',9,19)
    for a in parts[start:]:a['skin']=0
    with rig('Orbit',X,Y,.341):
        start=len(parts)
        egg('Planet',X,Y,.366,.572,.571,.571,'accent',N=42,V=22)
        ring('Orbit',X,Y,.375,.823,.057,'gold','y',72,rot=(.317,0,.37))
        for a in parts[start:]:a['skin']=0
        with skin(0):
            ring('Sky',X,Y,.362,.597,.022,'cream','y',64,rot=(.317,0,.37))
            envelope(X+.794,Y+.341,.533,.53,'cream','accent',.362)
            egg('Satellite',X-.818,Y-.252,.541,.109,.107,.111,'sun')

    with skin(0):
        with rig('Beacon',-.271,2.958,0):
            egg('Beacon lens',-.273,2.992,0,.083,.099,.11,'glow')
        for s in [-1,1]:
            p=bez([(-5.054,.733+s*.724),(-4.874,.733+s*.98,-4.468,.733+s*1.05,-4.02,.733+s*.999),(-4.243,.733+s*.651)],9)
            plate('Aerofoil',p,.024,.183,'accent',.046)
def carriage():
    # Railway coach with a roof, hanging pocket watch, illuminated cabin and side rod.
    with skin(1):
        x=-2.161;y=2.476;z=.458
        box('Post office roof',-.216,2.295,0,3.096,.678,1.032,.167,'shell',.104,.075)
        box('Drip edge',-.124,2.637,0,3.308,.186,1.251,.085,'gold',.043,.073)
        for s in (-1,1):
            for j in range(5):
                X=-1.169+j*.546;Y=2.261+.039*j
                box('Port',X,Y,s*.53,.374,.349,.049,.086,'dark',.017,.073)
                box('Lamp',X,Y,s*.555,.307,.284,.024,.061,'glow' if j%3 else 'sun',.009,.073)
                with swing(X,Y,0,.073):
                    frame('Recessed casement',rectangle(X,Y,.381,.358,.085,3),s*.568,.087,.039,'rim',.009,1)
                    frame('Polished rail',rectangle(X,Y,.362,.339,.076,3),s*.61,.012,.013,'brightBrass',.004,1)
                    box('Mullion',X,Y,s*.581,.031,.318,.036,.014,'gold',.009,N=2)
        disk('Watch fob',x,y+.751,z,.119,.196,'gold',.014,'y',24)
        ring('Watch chain',x,y+.916,z,.154,.044,'gold',N=36,V=8)
        disk('Station watch',x,y,z,.772,.471,'dark',.124,N=64,S=5)
        disk('Gold rim',x,y,z+.214,.749,.235,'gold',.089,N=68,S=5)
        disk('Porcelain dial',x,y,z+.314,.658,.166,'cream',.048,N=68)
        ring('Welt',x,y,z+.401,.634,.026,'dark',N=64)
        for j in range(48):
            a=tau*j/48
            if j%12==0:label(['III','XII','IX','VI'][j//12],x+.496*cos(a),y+.496*sin(a),z+.401,.115,.115,'dark')
            else:box('Division',x+.536*cos(a),y+.536*sin(a),z+.403,.117 if j%4==0 else .053,.019,.014,.008,'dark',.004,a,N=2,S=1)
        with rig('ClockHand',x,y,z+.421):
            box('Hour',x-.084,y+.086,z+.423,.299,.065,.036,.032,'dark',.015,-.78)
            box('Hand',x+.181,y+.099,z+.451,.446,.052,.036,.022,'accent',.014,.522)
            pin(x,y,z+.487,.059,'gold')
        # Shallow domed crystal with an open air pocket above both hands.
        collar('Crystal / flange',x,y,z+.444,.674,.056,.124,'gold',.014,N=66)
        ring('Crystal / compression ring',x,y,z+.5,.622,.013,'shadowBrass',N=68)
        lathe('Quartz',x,y,z,[(.493,.602),(.497,.631),(.509,.635),(.523,.615),(.549,.476),(.562,.308),(.57,.117),(.571,.043),(.571,.002),(.551,.002),(.551,.043),(.55,.117),(.542,.308),(.529,.476),(.506,.578)],'clear',N=68,closed=True)
        X=-3.817
        lathe('Stack',X,2.007,0,[(-.176,.361),(.007,.389),(.123,.32),(.357,.229),(.551,.374),(.71,.387),(.8,.351)],'dark','y',52)
        collar('Whistle',X,2.696,0,.427,.18,.172,'gold',.037,'y',48)
        disk('Flue',X,2.804,0,.359,.08,'dark',.02,'y',42)
        with rig('Steam',X,2.77,0):
            for j in range(3):egg('Puff',X-.014+.18*j,2.932+.239*j,.025,.15-.014*j,.112-.019*j,.121,'clear',.31,N=18,V=8)
        with rig('Nozzle',0,0,0):
            collar('Fluted head',-5.451,.716,0,1.053,.309,.219,'dark',.043,'x',66)
            ring('Lamp wreath',-5.551,.716,0,.914,.063,'gold','x',64)
            for j in range(18):
                a=j*tau/18
                egg('Lamp stud',-5.559,.716+.908*cos(a),.908*sin(a),.063,.048,.048,'glow' if j%3==0 else 'gold',N=12,V=6)
            for j in range(4):box('Cowling',-5.277+j*.204,-.389+.014*j,0,.112,1.015,1.424,.054,'accent',.042,-.446)
            box('Intake lip',-5.185,-.786,0,1.416,.183,1.604,.059,'gold',.041)
            box('Bracket',-4.938,1.72,0,.202,.293,.267,.053,'dark',.036)
            disk('Head lamp',-4.934,1.874,0,.231,.425,'gold',.062,'x',40)
            disk('Lamp lens',-5.141,1.874,0,.182,.113,'glow',.042,'x',36)
        for j in range(3):
            X=-3.896+j*.851;Y=-.842
            with rig('Wheel'+str(j),X,Y,.397):
                disk('Runner',X,Y,.415,.456,.249,'dark',.033,N=40)
                disk('Runner face',X,Y,.537,.405,.123,'accent',.039,N=40)
                ring('Tire',X,Y,.605,.362,.024,'gold',N=36)
                disk('Hub',X,Y,.636,.259,.073,'shell',.024,N=36)
                for a in np.arange(6)*pi/3:box('Spoke',X+.196*cos(a),Y+.196*sin(a),.682,.283,.04,.041,.02,'gold',.011,a,N=2)
                pin(X,Y,.697,.085,'gold')
        with rig('ConnectingRod',-3.051,-.917,.749):
            for j in range(2):
                X=-3.896+(j+.5)*.851
                box('Rod',X,-.998,.775,.678,.101,.063,.038,'steel',.015)
                box('Rod / recess',X,-.998,.807,.553,.045,.009,.022,'shadowBrass',.004)
                box('Rod / fluted relief',X,-.998,.811,.536,.022,.008,.01,'gold',.003)
        for j in range(2):box('Bolster',.554,1.896+j*.078,.724,2.292,.029,.038,.013,'gold',.009,.071)
        tag(1.81,2.146,.666,'R P O    4 2',.735,False,'dark','sun',.078)
def make():
    streamline();wheel();wings();ticket()
    with rig('Nozzle',-4.387,.716,0):
        collar('Aero bell',-4.516,.716,0,.849,.268,1.255,'gold',.036,'x',72)
        # Blackened bore all the way to the shadow disc. The illuminated
        # index and the subtle vanes stay behind the leading bezel.
        for j in range(14):
            a=tau*j/14
            box('Index / intake',-5.304,.716+.531*cos(a),.531*sin(a),.153,.036,.027,.012,'dark' if j%2 else 'rim',.008,rx(a)@ry(.168),N=2,S=1)
        collar('Intake / shoulder',-5.172,.716,0,.539,.085,.067,'dark',.018,'x',56)
        ring('Intake / short gleam',-5.186,.716,0,.453,.015,'gold','x',54,7)
        collar('Hose',-4.884,.716,0,.9,.488,.325,'rim',.068,'x',64)
        for k in range(12):
            t=k*tau/12
            box('Exhaust',-4.88,.716+.892*cos(t),.892*sin(t),.266,.074,.053,.025,'gold',.019,rx(t),N=2)
        collar('White collar',-5.076,.716,0,.898,.471,.164,'shell',.053,'x',68)
        barrel(-5.502,.716,.971,.626,0,'accent','gold')
        for k in range(12):
            a=tau*k/12
            pin(-5.329,.716+.963*cos(a),.963*sin(a),.038,'cream')
    carriage()
    charm(4.457,1.533,.249,0)
    info['pitch']=.239;info['yaw']=-.422;info['roll']=.051
