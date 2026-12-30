"""V8 second assembly pass. Parts are in the original design coordinates.
The sound control is physical. Its exact face position is also exported as a picking landmark.
"""
from kit import *
import kit as K

def monitor(i):
    # underside seats on the housing, never on the moving mode selector
    x,y,z,size=[(2.587,1.112,.725,.23),(3.16,.986,1.218,.233),
                (1.772,.899,.891,.249),(2.824,-.197,1.052,.203),
                (2.871,-.585,.662,.195),(3.06,-.562,1.147,.202)][i]
    r=size
    zf=z+.093
    info['sound']=[x,y,zf+.03]
    hit('sound',x,y,z+.02,2.14*r,2.14*r,.206)
    if i==1:
        lathe('Valve mounting',x,y,.814,[(-.133,.299),(-.099,.323),(.019,.344),(.176,.319),(.293,.291),(.373,.264)],'rim',N=38)
        ring('Valve / gasket',x,y,z-.136,.279,.034,'detail',N=40)
    if i==4:
        disk('Rosette / base',x,y,.456,.237,.405,'rim',.042,N=40,S=3)
        ring('Rosette / welt',x,y,.589,.242,.028,'gold',N=32)
    if i==5:box('Monitor / plinth',x,y,1.054,.447,.44,.218,.107,'rim',.045,N=4)
    for k in (0,1):
        with skin(k):
            trim=('gold','rim','gold','gold','gold','gold')[i] if not k else ['gold','detail','gold','gold','accent','detail'][i]
            base=('rim','rim','dark','dark','rim','rim')[i]
            if i in (0,2,5):
                rad=[.084,.069,.064,.10,.081,.127][i]
                box('Monitor / seat',x,y,z-.018,r*2.08,r*2.1,.127,rad,base,.026,N=5)
                frame('Monitor / inlay',rectangle(x,y,r*2.01,r*2.005,rad),z+.045,.039,.029,trim,.009)
                with rig('Mute',x,y,z+.047):
                    box('Bakelite key' if i==2 else 'Monitor / push',x,y,z+.064,r*1.753,r*1.735,.069,rad*.7,'screen',.021)
            else:
                disk('Receiver / shell',x,y,z-.043,r*1.078,.177,base,.042,N=36)
                collar('Receiver / bead',x,y,z+.049,r,.036,.046,trim,.011,N=42)
                with rig('Mute',x,y,z+.047):
                    disk('Receiver / push',x,y,z+.061,r*.861,.079,'screen',.024,N=40)
                if i==4:
                    for j in range(5):
                        a=j*tau/5+.17
                        egg('Ivory sepal' if k else 'Carmine sepal',x+cos(a)*r,y+sin(a)*r,z,.082,.062,.046,'detail' if k else 'accent',a,14,7)
                if i==3:
                    for j in range(14):
                        a=j*tau/14
                        box('Audio detent',x+r*cos(a),y+r*sin(a),z,r*.17,.017,.057,.008,'gold',.005,a,N=1,S=1)
            # Contrasting pressed enamel pictogram, with a moving mechanical shutter.
            with rig('Mute',x,y,z+.047):
                contour=vec([[-.61,-.194],[-.36,-.194],[.015,-.51],[.015,.512],[-.36,.194],[-.61,.194]])*r+[x,y]
                plate('Monitor / horn',rounded(contour,.014,3),zf+.018,.022,'audioInlay',.004,2)
                for j in range(2):
                    arc('Monitor / soundwave',x-r*.064,y,zf+.017,(.382+.264*j)*r,.015,-.745,.745,'wavelength',10)
                # a physical muting bar at rest, retracts behind the plate when opened
                with rig('Silencer',x,y,zf+.038):
                    box('Monitor / shutter',x+.335*r,y,zf+.038,.044,1.17*r,.021,.019,'signal',.008,-.67,N=4)
            if i==0:
                for s in (-1,1):
                    box('Post vents',x,y+s*.299,z,.266,.053,.04,.023,'rim',.016,.0,N=3)
            if i==5:
                for j in range(3):
                    pin(x-.115+.113*j,y+.255,z+.014,.021,'detail' if j!=k else 'gold')
    # Three lacquer samples around the selector, with an engraved stop on each side.
    # Leave the existing flower, lens and reel as the moving element.
    x,y,z=info['dial']
    if i==1:
        for k in [0,1]:
            with skin(k),rig('Tail'):
                for j in range(3):
                    ang=.38+.18*j
                    X=4.302+.179*j if not k else 3.755+.17*j
                    Y=1.144+.158*j if not k else .837+.012*j
                    Z=.45 if not k else .303
                    egg('Tail / hue',X,Y,Z,.073,.06,.044,['accent','gold','detail'][j],ang,14,7)
        return
    R,Z,start=[(.543,.849,1.309),(.1,0,0),(.518,1.302,1.071),(.532,1.184,1.22),(.444,.747,1.2),(.665,1.228,1.32)][i]
    for j in range(3):
        a=start+j*.25
        arc('Finish / insert',x,y,Z,R,.039,a,a+.178,['accent','detail','sun'][j],6)

def decorate(i):
    monitor(i)
    if i==0:
        import postal_finish
        postal_finish.make()
    if i==1:
        import tidal_finish
        tidal_finish.make()
    if i==2:
        import letterpress_finish
        letterpress_finish.make()
    if i==3:
        import optical_finish
        optical_finish.make()
    if i==4:
        import folding_finish
        folding_finish.make()
    if i==5:
        import broadcast_finish
        broadcast_finish.make()
