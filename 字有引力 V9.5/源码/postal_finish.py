"""Air mail and railway post. Indexed stamp, return spring and clockwork."""
from craft import *
def make():
    # Pilot socket is deliberately untouched. This annulus occupies the gap
    # between the fixed outside ring (r=1.44) and the revolving index marks.
    x,y=-3.17,.714
    with skin(0):
        with rig('Rotor'):
            for j in range(24):
                a=j*tau/24
                # The pad sits at +0.103 rad in the tooth valley. The long
                # approach flank lifts it on each 15 degree increment.
                cut=[(a-.125,1.299),(a+.066,1.299),(a+.073,1.365),(a+.055,1.401),(a-.023,1.398),(a-.101,1.358)]
                q=[(x+r*cos(t),y+r*sin(t)) for t,r in cut]
                tooth=plate('Index / detent',rounded(q,[.025,.018,.013,.017,.023,.027],2),1.143,.077,'gold',.007,2)
                X,Y=(tooth['v'][:,:2]-[x,y]).T
                tooth['weft']=np.column_stack((Y*cos(a)-X*sin(a),np.hypot(X,Y)*1.73))
                box('Index / burnished land',x+1.373*cos(a),y+1.373*sin(a),1.182,.025,.125,.011,.011,'brightBrass',.004,a+.031,N=2,S=1)
            collar('Index / blue gasket',x,y,1.104,1.348,.064,.046,'dark',.009,N=84,S=1)
            ring('Index / root fillet',x,y,1.153,1.296,.019,'shadowBrass',N=92,V=7)
        a=2.39
        X,Y=x+1.522*cos(a),y+1.522*sin(a)
        # Clockwise pawl with a real bearing and a little leaf spring.
        box('Pawl / socket',X,Y,1.032,.379,.203,.219,.096,'rim',.042,a-.97,N=6)
        with rig('Dog',X,Y,1.176):
            with swing(X,Y,0,a):
                q=[(X+.064,Y+.061),(X-.082,Y+.078),(X-.2,Y-.204),(X-.185,Y-.282),(X-.145,Y-.264),(X-.104,Y-.137),(X+.056,Y-.031)]
                plate('Pawl / beak',rounded(q,.022,4),1.218,.053,'brightBrass',.009)
                q=[(X-.173,Y-.224),(X-.194,Y-.268),(X-.169,Y-.276),(X-.147,Y-.228)]
                plate('Pawl / contact shoe',rounded(q,.007,3),1.179,.055,'lipSteel',.004,2)
                box('Pawl / inset',X-.082,Y-.106,1.245,.043,.12,.008,.021,'shadowBrass',.003,-.491,N=3,S=1)
                box('Pawl / red lacquer',X-.082,Y-.106,1.25,.026,.101,.007,.012,'accent',.003,-.491,N=3,S=1)
            disk('Pawl pivot',X,Y,1.211,.067,.052,'dark',.017,N=28)
            ring('Pawl / shoulder',X,Y,1.245,.064,.013,'rim',N=28,V=7)
            pin(X,Y,1.254,.048,'gold')
        line('Leaf spring',[(X-.022,Y-.038),(X-.12,Y-.147,X-.058,Y-.264,X+.011,Y-.305)],1.138,.017,'lipSteel',7,12)
        with rig('Nozzle'):
            y=.716
            # Inked relief with a brass capillary, set proud of the red enamel.
            around_x(collar('Die / brass rule',-5.525,y,0,.933,.029,.062,'brightBrass',.011,'x',88),-5.525,y)
            ring('Die / blind line',-5.512,y,0,.765,.021,'shadowBrass','x',88)
            # Free radial travel for the flexible return at maximum preload.
            around_x(collar('Die / hard shoe',-5.526,y,0,.886,.032,.058,'shadowBrass',.009,'x',88),-5.526,y)
            around_x(collar('Die / slip channel',-5.537,y,0,.851,.013,.045,'dark',.005,'x',72),-5.537,y)
            with rig('StampLip',-5.564,y,0):
                around_x(lathe('Ink / rolled face',-5.564,y,0,[(-.075,.827),(-.067,.858),(-.046,.868),(-.034,.861),(-.029,.833),(.012,.828),(.024,.811),(.012,.802),(-.027,.804),(-.046,.78),(-.068,.791)],'die','x',84,closed=True),-5.564,y)
                ring('Ink / raised edge',-5.633,y,0,.844,.012,'accent','x',88)
                for j in range(32):
                    a=tau*(j+.2)/32
                    box('Ink / die face',-5.638,y+.809*cos(a),.809*sin(a),.031,.034,.088 if j%4 else .039,.012,'die',.009,rx(a),N=2,S=1)
            for j in range(6):
                t=tau*j/6+.29
                for n in range(3):
                    a=t+n*.058
                    box('Engine / intake',-4.581,.716+.844*cos(a),.844*sin(a),.244,.038,.033,.014,'rim',.009,rx(a),N=2,S=1)
        # Airmail bridle, die-cut and stitched along the upper contour.
        for s in (-1,1):
            for j in range(14):
                X=-1.022+j*.211
                box('Air mail / hem',X,1.773+.084*(X+1.1),s*.719,.093,.018,.019,.007,'detail' if j%3 else 'accent',.006,.079,N=1,S=1)
        # Local mail slot is already tilted by 29.3 degrees. Apply that same
        # transform to the seal and its pivot, including the underside.
        x=3.972;y=-1.027;a=.512
        X=x+.26*sin(a);Y=y-.26*cos(a)
        with swing(x,y,0,a):
            with rig('PostSeal',X,Y,.863):
                disk('Seal / wax button',x,y-.26,.863,.097,.032,'wax',.012,N=25)
                ring('Seal / embossed border',x,y-.26,.881,.074,.009,'brightBrass',N=22,V=6)
                star('Seal / star',x,y-.26,.884,.055,'cream',5)
            for s in (1,-1):
                for j in range(5):
                    box('Sleeve / folded paper',x+s*.319,y-.326-j*.023,.838,.026,.016,.029,.006,'porcelain',.004,N=1,S=1)
                line('Sleeve / diagonal',[(x+s*.328,y-.426),(x+s*.132,y-.268)],.835,.009,'board',6)
        # enamel wing insignia at the hinge, with a stepped gold border
        for j in range(3):
            box('Pilot / flash',-1.546+.131*j,1.808+.027*j,.756,.067,.191-.017*j,.048,.027,'accent' if j==1 else 'gold',.012,-.467,N=3)
    with skin(1):
        # Railway chronometer: outer rim polished by fingers, darker milled seat.
        x,y,z=-2.161,2.476,.458
        ring('Watch / bevel',x,y,z+.351,.704,.029,'brightBrass',N=74,V=9)
        ring('Watch / bezel shadow',x,y,z+.375,.677,.012,'shadowBrass',N=74,V=7)
        for j in range(46):
            a=tau*j/46
            box('Watch / fluted back',x+.749*cos(a),y+.749*sin(a),z+.186,.024,.044,.139,.012,'gold',.009,a,N=2,S=1)
        for j in range(10):
            a=tau*j/10
            box('Winding crown',x+.119*cos(a),y+.757,z+.118*sin(a),.026,.116,.029,.011,'brightBrass',.007,ry(-a),N=2,S=1)
        arc('Watch / minute track',x,y,z+.403,.389,.009,.93,4.352,'shadowBrass',36)
        label('R P O',x,y-.264,z+.408,.245,.052,'shadowBrass')
        with rig('Seconds',x,y,z+.478):
            box('Seconds / enamel',x-.107,y,z+.48,.663,.025,.016,.009,'coral',.006,N=2)
            ring('Seconds / crook',x+.194,y,z+.482,.054,.012,'gold',N=18,V=6)
            pin(x,y,z+.505,.042,'brightBrass')
        for j in range(3):
            X=-3.896+j*.851;Y=-.842
            with rig('Wheel'+str(j)):
                ring('Rail / burnish',X,Y,.535,.455,.018,'lipSteel',N=46)
                disk('Crank / pin',X,Y-.156,.761,.046,.171,'lipSteel',.007,N=24)
                collar('Crank / journal',X,Y-.156,.711,.108,.061,.043,'shadowBrass',.008,N=28,S=1)
                ring('Crank / thrust face',X,Y-.156,.73,.092,.009,'brightBrass',N=24,V=6)
                disk('Crank / lock nut',X,Y-.156,.847,.058,.031,'brightBrass',.006,N=8)
                box('Crank / driver slot',X,Y-.156,.863,.069,.015,.006,.005,'shadowBrass',.002,-.43,N=2,S=1)
            with rig('ConnectingRod'):
                collar('Crank / bearing',X,Y-.156,.781,.115,.049,.088,'brightBrass',.011,N=32)
                collar('Crank / liner',X,Y-.156,.785,.065,.018,.1,'rim',.006,N=24,S=1)
                ring('Crank / oil lip',X,Y-.156,.824,.078,.006,'shadowBrass',N=28,V=6)
                ring('Crank / concentric turn',X,Y-.156,.826,.098,.003,'lipSteel',N=28,V=6)
                disk('Crank / oil cup',X,Y-.047,.786,.024,.025,'shadowBrass',.006,'y',14)
        for j in range(5):
            X=-1.169+j*.546;Y=2.261+.039*j
            box('Cabin / sill',X,Y-.205,.579,.412,.035,.126,.015,'brightBrass',.008,.073,N=2)
            with rig('Blind'+str(j),X,Y+.166,.613):
                box('Cabin / shade',X,Y+.138,.615,.303,.047,.027,.011,'shadowBrass',.007,.073,N=2)
        x=3.972;y=-1.027
        with swing(x,y,0,.512):
            for s in (-1,1):
                for j in range(6):
                    box('Ticket / perforation',x-.297+.113*j,y-.216+s*.183,.833,.051,.019,.014,.008,'board',.004,N=1,S=1)
                for j in range(11):
                    box('Handle / stitch',x+s*.641,y-.958+.111*j,.747,.018,.066,.012,.008,'board',.005,N=2,S=1)
            label('NIGHT',x-.012,y-.621,.751,.481,.076,'board')
        for j in range(4):
            a=j*.196
            box('Rail / louvre',2.161+a,1.878+.073*a,.728,.117,.055,.034,.019,'shadowBrass',.013,.073,N=3)
