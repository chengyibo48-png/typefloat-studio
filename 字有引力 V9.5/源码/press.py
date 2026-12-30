from shapes import *
def chassis():
    # The cut of the machine is deliberately horizontal and stepped, like a compositor's rule.
    p=rounded([(-5.406,1.673),(.882,1.665),(1.535,2.13),(3.873,2.19),(4.846,1.597),(4.978,-.038),(4.212,-.465),(-4.88,-.466),(-5.391,-.152)], [.147,.218,.159,.185,.141,.141,.216,.111,.14],7)
    plate('Press casting',p,0,1.669,'rim',.095,5)
    a=clean(p);o=outward(a)[1]
    for s in [-1,1]:
        plate('Foundry',a-o*.108,s*.803,.132,'shell',.047)
        for x,y in [(-4.498,1.395),(-4.52,-.185),(-3.873,-.188),(1.175,-.149),(4.582,.369)]:
            bolt(x,y,s*.885,.064,s,'dark')
        if s<0:
            for i in range(3):box('Slots',1.803,1.01-.159*i,.882*s,.44,.072,.044,.032,'dark',.012)
        line('Hairline',[(-4.18,1.49),(.816,1.492),(1.631,1.992)],.873*s,.019,'accent')
    box('Platen foot',-1.318,-.449,0,6.707,.273,1.744,.061,'dark',.046)
    box('Apron',-2.918,-.603,0,2.473,.274,1.681,.098,'accent',.038)
    for j in range(8):box('Rib',-3.792+j*.253,-.742,0,.103,.061,1.292,.017,'dark',.016)
    # Guillotine and exposed rolls at a planar letter slot, not a circular bell.
    x=-5.522;y=.667
    port(x-.204,y)
    # A cut-through mouth with two separated lips. Keep the leading edge of
    # the return springs behind the roller bearings and inside the cheek.
    box('Slot',x+.346,y,0,.523,1.273,1.901,.081,'dark',.048)
    for k in (1,-1):
        box('Platen',x,y+k*.529,0,.492,.379,2.055,.082,'accent',.056)
        box('Steel cutting edge',x-.233,y+k*.349,0,.107,.052,1.974,.017,'gold',.012)
        for s in (-1,1):
            box('Cutaway / throat',x-.214,y+k*.197,.909*s,.369,.302,.077,.039,'dark',.016,N=3,S=2)
            box('Cutaway / way',x-.38,y+k*.214,.909*s,.062,.228,.084,.021,'steel',.011,N=2,S=2)
        box('Feeder',x+.223,y,1.017*k,.992,1.272,.138,.144,'accent',.041)
        box('Black bar',x+.21,y,1.095*k,.868,.182,.026,.033,'dark',.01)
        for j in (1,-1):pin(x+.544,y+j*.447,k*1.088,.055,'cream')
    with rig('PressRoll',x-.15,y+.154,0):
        disk('Delivery roll',x-.15,y+.154,0,.135,1.845,'dark',.021,'z',42)
        for t in np.arange(12)*tau/12:box('Roll teeth',x-.15+.125*cos(t),y+.154+.125*sin(t),0,.020,.027,1.598,.009,'rim',.007,t,N=2,S=1)
    with rig('Cutter',x-.308,y+.266,0):
        box('Shear',x-.378,y+.356,0,.061,.259,1.737,.021,'steel',.013)
        box('Shear / spine',x-.409,y+.411,0,.032,.092,1.736,.012,'dark',.007,N=2,S=2)
        for j in range(14):box('Teeth',x-.378,y+.231,(j-6.5)*.119,.047,.074,.065,.012,'lipSteel',.008,(pi/4,0,0),N=2,S=1)
    with rig('Hammer',-4.65,.475,1.023):
        box('Escapement',-4.524,.712,1.046,.162,.714,.193,.065,'dark',.044,-.514)
        disk('Linkage',-4.65,.475,1.154,.107,.086,'steel',.023,N=24)
        box('Type block',-4.346,1.005,1.044,.316,.285,.226,.053,'gold',.034,-.453)
    # The miniature on this side is built as a separate assembly in cameos.py.
def inputSlot():
    hand(3.49,-1.516,1.683,2.722,.177,.721)
    x=3.49;y=-1.516
    with swing(x,y,0,.177):
        p=rounded([(x-.962,y+1.408),(x+.948,y+1.525),(x+.82,y-.196),(x+.941,y-1.322),(x+.718,y-1.547),(x-.699,y-1.551),(x-.881,y-1.441)],.113,6)
        plate('Card reader',p,0,1.101,'dark',.066,4)
        for s in [-1,1]:
            box('Card frame',x,y-.1,.544*s,1.546,2.36,.159,.154,'accent',.053)
            box('Card',x,y-.18,.633*s,1.208,1.796,.124,.102,'grip',.043)
            box('Paper slot',x,y+.421,.731*s,1.277,.149,.126,.051,'dark',.038)
            with skin(0):
                box('Stub',x,y+.211,.75*s,.883,.423,.039,.021,'paper',.011)
                for j in range(7):box('Paper teeth',x+(j-3)*.126,y+.013,.755*s,.091,.091,.041,.014,'paper',.009,pi/4,N=1)
                for j in range(3):box('Ink',x,y+.108+j*.086,.778*s,.482+.105*j,.027,.023,.011,'dark',.006)
                for j in range(3):
                    box('Chevron',x,y-.334-.211*j,s*.706,.795,.064,.054,.031,'cream',.021)
            with skin(1):
                box('Measurement window',x,y-.282,s*.694,.834,1.002,.084,.064,'shell',.027)
                box('Calibration film',x,y-.282,s*.764,.72,.912,.085,.059,'rim',.033)
                for j in range(9):box('Scale',x-.255,y+.034-j*.086,s*.811,.106 if j%2 else .17,.027,.015,.012,'glow',.004,N=1,S=1)
                box('Locator',x+.034,y-.339,s*.82,.517,.061,.053,.029,'accent',.021)
                box('Slide',x,y-.279,s*.861,.728,.921,.108,.064,'lens',.05)
            for j in [-1,1]:bolt(x+.576*j,y-1.089,.628*s,.063,s)
        box('Folding base',x,y-1.412,0,1.941,.259,1.126,.055,'shell',.037)
        for j in range(7):box('Heel grips',x-.724+j*.24,y-1.534,0,.125,.089,.84,.024,'dark',.011,N=3)
    p=rounded([(-.122,-.383),(-.122,-1.869),(3.284,-1.869),(3.213,-1.631),(.112,-1.631),(.116,-.391)],.068,5)
    plate('Guard',p,0,.481,'dark',.034)
    for s in (-1,1):box('Tab',1.789,-1.751,s*.24,1.179,.059,.064,.019,'detail',.018)
    action(1.422,-.454,.949,2)
def spool():
    # 2.54-unit paper cylinder with a curled trailing edge.
    x=3.177;y=1.508
    with rig('Spool',x,y,.583):
        disk('Roll',x,y,.269,1.276,1.683,'paper',.052,N=88)
        for j in range(9):ring('Paper edge',x,y,1.118,.553+.08*j,.011,'shell' if j%3 else 'gold',N=66,V=6)
        with skin(0):
            ring('Ink ribbon',x,y,1.137,.962,.076,'detail',N=72)
            for j in range(12):
                a=j*tau/12
                box('Punch',x+cos(a)*1.088,y+sin(a)*1.088,1.122,.076,.138,.022,.008,'dark',.006,a,N=1,S=1)
            ring('Lead',x,y,1.128,.714,.037,'dark',N=60)
        with skin(1):
            disk('Cyanotype',x,y,1.153,1.077,.137,'rim',.032,N=74)
            for j in range(14):
                a=tau*j/14
                box('Roller spokes',x+.701*cos(a),y+.701*sin(a),1.259,.644,.094,.177,.043,'steel' if not j%3 else 'detail',.029,a)
            ring('Registration',x,y,1.261,1.027,.043,'accent',N=72)
            ring('Registration',x,y,1.234,.712,.021,'cream',N=60)
    disk('Bearing',x,y,1.208,.568,.169,'dark',.036,N=50)
    with rig('Dial',x,y,1.319):
        disk('Starter',x,y,1.321,.453,.243,'accent',.074,N=50,S=4)
        disk('Mark',x,y,1.411,.288,.107,'cream',.036,N=44)
        box('Trigger pin',x,y,1.497,.672,.117,.178,.057,'dark',.049,-.213)
    knob(x,y,1.567,.81,.517)
    with skin(0):
        # continuous sheet lifts from the roll and curves to the back of the press
        p=bez([(3.027,2.732),(4.714,2.981,4.53,1.607,5.332,1.904),
            (5.747,2.047,5.764,2.416,5.473,2.516),(5.391,2.442),
            (5.6,2.335,5.497,2.095,5.299,2.054),
            (4.664,1.842,4.595,3.081,3.009,2.848)],14)
        plate('Curved proof paper',p,.16,1.462,'paper',.017)
        # Print along the outer Bezier of the curled page rather than inside the sheet.
        for j in range(10):
            t=.46+j*.043; u=1-t
            q,r,s,v=vec((4.664,1.842)),vec((4.595,3.081)),vec((3.009,2.848)),vec((5.299,2.054))
            X,Y=u**3*v+3*t*u*u*q+3*t*t*u*r+t**3*s
            slope=u*u*(q-v)+2*t*u*(r-q)+t*t*(s-r)
            a=atan2(-slope[1],-slope[0])
            for k in [-1,1]:
                box('Printed column',X,Y+.006,.167+.309*k,.039 if j<9 else .058,.023,.516 if j%3 else .322,.008,'dark' if j!=9 else 'accent',.005,a,N=2,S=1)
        box('Side cheek',4.474,.562,1.203,1.044,.818,.078,.081,'dark',.018)
        label('NEWS',4.482,.643,1.245,.716,.192,'paper')
        for j,m in enumerate(['accent','detail','shell']):box('Colour check',4.244+.215*j,.403,1.25,.185,.097,.037,.014,m,.009,N=2)
    with skin(1):
        # Pivoting set square, frosted guide and a broad overhanging surveyor's rule.
        p=rounded([(2.027,2.303),(1.658,2.984),(4.949,3.049),(5.246,.097),(4.532,-.067),(4.294,2.473)],.097)
        plate('Caliper',p,.091,1.418,'rim',.039)
        # Shared datum with the animated slide. The raised cap is cut with
        # graduated notches along its inner edge, exposing the enamel below.
        U,V=4.986,1.285
        with swing(U,V,0,.104):
            box('Rule',U-.028,V+.191,.829,.488,2.82,.095,.039,'inkBlue',.024,N=3)
            box('Metric / bed',U-.088,V+.191,.879,.299,2.771,.021,.017,'paper',.007,N=3)
            q=[(U-.241,V-1.189),(U+.066,V-1.189)]
            for j in range(31):
                w=.192 if j%5==0 else .121 if j%2 else .072
                h=V-1.119+j*.086
                q.extend([(U+.066,h),(U+.066-w,h),(U+.066-w,h+.016),(U+.066,h+.016)])
            q.extend([(U+.066,V+1.568),(U-.241,V+1.568)])
            plate('Metric / cut graduations',q,.895,.018,'inkBlue',.002,1)
            for u in (-.256,.191):
                box('Metric / shoulder',U+u,V+.191,.893,.029,2.706,.049,.012,'lipSteel',.008,N=2,S=2)
            box('Metric / track',U+.117,V+.191,.878,.092,2.748,.018,.009,'dark',.004,N=2,S=1)
            for v in (-1.093,1.463):
                box('Metric / stop',U+.125,V+v,.918,.158,.083,.097,.019,'accent',.012,N=3)
                bolt(U+.127,V+v,.967,.027)
        with rig('Pen',4.999,1.337,.28):
            disk('Pencil',5.556,1.132,.786,.136,2.423,'accent',.023,'y',8)
            disk('Pencil grip',5.556,2.158,.786,.153,.405,'dark',.036,'y',24)
            disk('Ferrule',5.556,2.37,.786,.152,.113,'steel',.018,'y',24)
            lathe('Pencil cone',5.556,-.219,.786,[(-.306,.019),(-.261,.036),(.169,.14)],'paper','y',12)
            egg('Lead',5.556,-.502,.786,.03,.083,.034,'accent',N=12,V=6)
        for j in range(3):box('Clip',5.275,.413+j*.761,.674,.676,.126,.515,.061,'gold',.041)
def keys():
    with skin(1):
        # The pantograph is a sliding cut-paper protractor mounted on the shoulder.
        x=-.768;y=1.63
        with rig('Caliper',x,y,0):
            for j in [-1,1]:
                X=x+j*.391
                box('Pantograph arm',X,2.392,-.274,.137,1.66,.17,.063,'detail',.034,j*.571)
                box('Groove',X,2.392,-.175,.052,1.287,.031,.024,'dark',.014,j*.571)
            disk('Clamp',x,3.059,-.223,.206,.294,'rim',.053,N=34)
            disk('Pencil lock',x,3.059,-.038,.145,.138,'accent',.033,N=32)
            pin(x,3.059,.037,.083,'paper')
        for k in [1,-1]:
            box('Guide',-5.509,.669+k*.793,.092,.531,.171,1.988,.05,'detail',.032)
            for j in range(3):box('Roller edge',-5.322+.219*j,.669+k*.542,1.118,.119,.052,.044,.026,'paper',.019)
        box('Proof strip',-2.336,-.684,.017,3.297,.184,1.582,.046,'detail',.04)
        for j in range(17):box('Strip index',-3.814+.181*j,-.641,.816,.024,.111 if j%4==0 else .067,.032,.012,'dark',.006,N=2,S=1)
    with skin(0):
        # A projecting mechanical return lever with a red ball and a registration flag.
        with rig('Return',-4.396,1.643,-.017):
            line('Return lever',[(-4.462,1.492),(-4.538,2.191),(-4.598,2.312,-4.713,2.312),(-5.117,2.312)],.08,.067,'steel',10)
            egg('Return lever bulb',-5.098,2.312,.08,.229,.211,.241,'accent')
            collar('Lever grip',-4.81,2.312,.08,.115,.089,.221,'dark',.026,'x',28)
        tag(-2.941,1.516,.811,'PRESS    /    03',1.137,False,'dark','paper')
    # The pivot cap on the proofing lever is the touch easter egg.
    with rig('Stamp',-2.968,-.437,.911):
        box('Reader',-2.968,-.435,.938,.961,.291,.214,.068,'shell',.028)
        label('O K',-2.967,-.436,1.051,.432,.137,'dark')
        label('!',-2.967,-.436,.823,.16,.14,'accent',back=True)
    for x,y,idx in [(-3.071,2.092,1),(-1.157,1.931,2)]:
        box('Cup',x,1.698,0,1.662,.206,1.088,.086,'dark',.05)
        with rig('Key'+str(idx),x,y,0):
            box('Stem',x,1.887,0,1.253,.561,.737,.091,'steel',.046)
            with skin(0):
                box('Key',x,y+.139,0,1.512,.569,1.097,.129,'accent' if idx==1 else 'detail',.093,rot=.019*idx,S=5)
                box('Shadow',x,y+.279,0,1.374,.347,1.106,.086,'accent' if idx==1 else 'detail',.068)
                label('P R I N T' if idx==1 else 'A a',x,y+.173,.56,.887 if idx==1 else .493,.188,'cream' if idx==1 else 'dark')
                for j in range(3):box('Top mark',x+(j-1)*.243,y+.445,0,.048,.022,.605,.011,'dark',.008,N=2)
            with skin(1):
                disk('Key spacer',x,y+.016,0,.421,.384,'dark',.027,'y',36)
                disk('Proofing key',x,y+.27,0,.601,.32,'shell',.066,'y',44,S=4)
                ring('Dial',x,y+.419,0,.506,.041,'accent','y',42)
                for j in range(14):
                    t=j*tau/14;box('Grip',x+.597*cos(t),y+.255,.597*sin(t),.055,.171,.079,.019,'rim',.009,ry(-t),N=2,S=1)
    for j in range(11):box('Rack',-.038+j*.133,1.733+.062*j,0,.071,.306,1.267,.033,'rim',.027,.32,N=3)
    with rig('Carriage',-.145,-.213,.905):
        box('Reglet',-.145,-.239,.933,2.456,.212,.148,.041,'dark',.033)
        for j in range(14):box('Lead',-1.188+j*.156,-.231,1.009,.049,.109,.021,.012,'detail' if j%3==1 else 'cream',.007,N=1,S=1)
        box('Stop',1.061,-.24,.966,.218,.273,.291,.037,'accent',.023)
def make():
    inputSlot();chassis();spool();keys()
    shapeWindow(rectangle(-1.332,.682,5.247,1.218,.144),-1.332,.682,.866,5.247,1.218,'box',.144,.108,('dark','detail','shell'))
    display(1.881,.109,.882,.771,.441,.051,'rim','dark')
    for j in range(5):pin(2.496+.154*j,.015,.876,.047,'accent' if j%2 else 'detail')
    info['yaw']=-.411;info['pitch']=.293;info['roll']=.032
