"""Moving paper cone under an independent grille, or a damped segmented waveguide."""
from craft import *
def make():
    x,y=-5.457,.268
    with rig('Horn'):
        with skin(0):
            # A woven annulus is held by two fine binding rings, independent of
            # the dished paper cone. Tapered front line follows the rolled edge.
            for r in (1.253,1.676):
                around_x(ring('Grille / binding',x+.013,y,0,r,.030,'shadowBrass','x',96,8),x,y)
                around_x(ring('Grille / burnished bead',x-.012,y,0,r,.012,'brightBrass','x',96,6),x,y)
            for j in range(78):
                a=tau*j/78+.021
                pts=[]
                for n in range(-1,12):
                    r=1.28+n*.0355
                    u=.016+.018*cos(n*pi/2+j*pi)
                    pts.append((x+u,y+r*cos(a),r*sin(a)))
                pipe('Grille / warp',pts,.013,'yarn' if j%3 else 'flax',6)
            for j in range(6):
                pts=[];r=1.28+j*.071
                for n in range(156):
                    a=tau*n/156+.021
                    u=.016-.018*cos(n*pi/2+j*pi)
                    pts.append((x+u,y+r*cos(a),r*sin(a)))
                pipe('Grille / weft',pts,.014,'flax',6,True)
            for a in np.arange(8)*tau/8+.256:
                ring('Screw / lip',x-.099,y+2.221*cos(a),2.221*sin(a),.076,.012,'shadowBrass','x',21,6)
                box('Screw / slot',x-.122,y+2.221*cos(a),2.221*sin(a),.012,.082,.019,.006,'dark',.004,rx(a),N=1,S=1)
            around_x(ring('Walnut / veneer',x-.077,y,0,2.34,.022,'walnut','x',96),x,y)
            with rig('Diaphragm'):
                for i in range(3):
                    ring('Paper cone / valley',x+.181+.027*i,y,0,1.534-i*.11,.024,'paperFold','x',81,7)
                ring('Paper cone / gasket',x+.202,y,0,.791,.033,'feltBass','x',72)
                for j in range(32):
                    a=tau*j/32
                    pipe('Paper cone / radial seam',[(x+.298,y+.857*cos(a),.857*sin(a)),(x+.211,y+1.229*cos(a),1.229*sin(a))],.008,'flax',5)
        with skin(1):
            # Light is recessed in the extrusion; the dark seat stays readable
            # at peak. Six independent bands chase around the horn.
            for j in range(12):
                a=tau*(j+.5)/12
                with swing(x,y,0,rx(a)):
                    box('Meter / light well',x+.278,y+2.377,0,.603,.052,.345,.024,'feltBass',.014,N=2)
                    for j0 in (1,-1):
                        box('Meter / return',x+.296,y+2.388,j0*.184,.611,.042,.037,.018,'brushed',.012,N=2)
                    for t in range(6):
                        X=x+.821+t*.107;R=1.984-.0522*t
                        for k in (-1,1):
                            box('Diffuser back',X,y+R-.041,k*(.307+.012*t),.098,.068,.18+.022*t,.026,'feltBass',.012,-.454,N=2,S=1)
                            # Dark, bent returns swallow lateral spill. The
                            # silver teeth separate the six chase channels.
                            z=k*(.307+.012*t)
                            box('Guide / divider',X+.049,y+R-.023,z,.015,.071,.161+.022*t,.006,'brushed',.004,-.454,N=1,S=1)
                    for k in (-1,1):
                        for edge,mat in [(.212,'brushed'),(.398,'rim')]:
                            a=.005 if edge<.3 else .120
                            pipe('Guide / rolled return',[(x+.761,y+2.017,k*edge),(x+1.403,y+1.705,k*(edge+a))],.018,mat,6)
                    for t in range(3):
                        X=x+1.938+t*.195
                        R=1.58-.067*t
                        box('Guide / cooling slot',X,y+R,0,.118,.052,.161,.019,'dark',.013,-.36,N=2,S=1)
            with rig('Diaphragm'):
                for j in range(36):
                    a=j*tau/36
                    box('Voice coil / diffuser',x+.132,y+.823*cos(a),.823*sin(a),.069,.134,.038,.017,'meter'+str(j%6),.011,rx(a),N=2)
                    for k in range(3):
                        t=a+k*.041
                        r=1.012+k*.161
                        box('Voice coil / slit',x+.246-k*.044,y+r*cos(t),r*sin(t),.046,.071,.034,.015,'feltBass',.01,rx(t),N=2,S=1)
            for n in range(6):
                a=tau*n/6+.273
                arcpts=[(x-.093,y+1.792*cos(t),1.792*sin(t)) for t in np.linspace(a,a+.862,18)]
                pipe('Wave / radial strip',arcpts,.022,'meter'+str(n),7)
    with skin(0):
        for X,Y,angle in [(-1.076,1.979,-.322),(3.27,2.126,.408)]:
            with swing(X,Y,0,angle):
                box('Handle / ferrule',X,Y,0,.501,.127,.827,.057,'shadowBrass',.026)
                p=box('Handle / end grain',X,Y+.083,0,.461,.082,.797,.038,'wood',.019)
                v=p['v']-[X,Y,0]
                p['weft']=np.column_stack([v[:,1]*.7,np.hypot(v[:,0],v[:,2])*.913])
                box('Handle / brass lip',X,Y+.135,0,.461,.024,.801,.012,'brightBrass',.009,N=2,S=1)
        for j in range(12):
            X=.041+.174*j
            for s in (-1,1):
                box('Handle / leather seam',X,3.241,.434*s,.096,.016,.013,.007,'flax',.004,.092,N=2,S=1)
                box('Handle / edge',X,2.996,.432*s,.088,.026,.016,.008,'walnut',.006,N=2,S=1)
        for row in (0,1):
            for j in range(9):
                X=-1.193+.416*j;Y=1.571-.105*row-.071*(X-.74)**2
                if j<2 or j>6:pin(X,Y,1.063,.022,'brightBrass')
        for j in range(5):
            X=-.305+j*.47
            with rig('Preset'+str(j)):
                box('Preset / stripe',X,2.081,.125,.183,.035,.082,.017,'shadowBrass' if j!=2 else 'cream',.011,N=2)
        with rig('SweepNeedle',-.536,-.62,1.162):
            box('Station / lamp',-.536,-.611,1.164,.108,.119,.036,.031,'wick',.012,N=3)
        x=3.257;y=-2.131
        with swing(x,y,0,.418):
            for s in (-1,1):
                for j in range(4):
                    box('Sound / grille',x,y-.457-j*.119,s*.779,.896-j*.117,.018,.017,.008,'feltBass',.005,N=2,S=1)
    with skin(1):
        for j in range(4):
            x=3.66+j*.315
            box('Fader / slot',x,2.197+.193*sin(j),.389,.128,.719,.014,.021,'feltBass',.006,N=3)
            with rig('Slide'+str(j),x,2.538+.193*sin(j),.446):
                box('Fader / indicator',x,2.538+.193*sin(j),.534,.154,.019,.017,.008,'meter'+str(j),.005,N=2)
        a=.418;x=3.257;y=-2.131
        X=x-.334*cos(a)-.211*sin(a);Y=y-.334*sin(a)+.211*cos(a)
        with rig('TakeUp',X,Y,.913):
            disk('Take up / rubber',X,Y,.913,.161,.056,'feltBass',.023,N=27)
            for j in range(4):
                t=tau*j/4
                pin(X+.102*cos(t),Y+.102*sin(t),.947,.029,'brushed')
            pin(X,Y,.956,.045,'meter2')
        with swing(x,y,0,a):
            for s in (-1,1):
                box('Tape / leader',x-.103,y+.213+.193*s,.913,.594,.021,.031,.009,'brushed',.007,.224*s,N=2)
        for j in range(5):
            with rig('Latch'+str(j),-.607+2*j*.322,2.003,0):
                box('Deck / light',-.607+2*j*.322,2.156,0,.14,.022,.224,.011,'meter'+str(j),.006,N=2,S=1)
