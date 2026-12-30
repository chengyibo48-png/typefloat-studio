"""Lime soda and bioluminescent jelly. Flexible returns and folded fins."""
from craft import *
def make():
    x,y=-5.36,.634
    with skin(0):
        with rig('Lip'):
            # Two-part elastomer. The tight wrapped seam is below the surface.
            ring('Lip / wet meniscus',x-.119,y,0,.887,.026,'pool','x',92,9)
            ring('Lip / return groove',x-.074,y,0,1.177,.014,'lagoon','x',88,7)
            ring('Lip / narrow seam',x+.619,y,0,1.503,.023,'mould','x',86,8)
            with rig('FilmBubble',x+.221,y,0):
                lathe('Bubble / water skin',x+.203,y,0,[(-.212,.046),(-.201,.168),(-.143,.412),(-.085,.551),(.012,.678),(.028,.682),(-.072,.554),(-.128,.416),(-.184,.171),(-.202,.046)],'lens','x',62,closed=True)
                for j in range(3):
                    a=.66+j*.306
                    pts=[(x+.122-j*.03,y+(.522-.064*j)*cos(t),(.522-.064*j)*sin(t)) for t in np.linspace(a,a+.19-.05*j,8)]
                    pipe('Shimmer / bead',pts,.017 if j==0 else .011,'strip',7)
            for j in range(11):
                a=2*pi*(j+.396)/11
                t=.01+.019*sin(3*a)
                egg('Mouth / dew',x-.144,y+.995*cos(a),.995*sin(a),.031,.054+t,.064+t,'glaze',rx(a),14,8)
        with rig('Pump'):
            for i in range(3):
                X=-1.462-i*.87
                for s in (-1,1):
                    ring('Pump / annular bead',X+s*.331,-.987,0,.612,.019,'mould','x',46,6)
        # Tiny citrus vesicles curve with the wedge. White membranes at their edges.
        X,Y=-3.758,2.575
        for i in range(8):
            a=tau*i/8
            for j in range(3):
                q=a+.15+.24*j;R=.396-.033*(i%2)
                egg('Lime / vesicle',X+R*cos(q),Y+R*sin(q),.285,.067,.032,.022,'lime' if (i+j)%3 else 'pool',q,13,6)
            arc('Lime / rind',X,Y,.289,.458,.013,a+.041,a+.737,'lime',10)
            pin(X+.547*cos(a+.143),Y+.547*sin(a+.143),.257,.026,'cream')
        # Hollow bent straw with a cut elliptical bore.
        with swing(-4.761,3.133,0,-.07):
            collar('Straw / rim',-4.774,3.133,0,.108,.031,.107,'cream',.011,'x',28)
            disk('Straw / aperture',-4.828,3.133,0,.077,.014,'rim',.004,'x',22)
        for j in range(3):
            a=.497+j*.186
            inset('Belly / tide',[(-1.439,.094+j*.035),(-.288,-.367,1.241,.251,1.354,.704)],1.542,.012,'strip',.94-.064*j,1)
        with rig('Tail'):
            for j in range(6):
                pin(3.874+.121*j,.826-.077*j,.453,.021,'lagoon')
    with skin(1):
        with rig('Lip'):
            # Paired inside/outside veins follow the radial canal. A thin ridge
            # turns cool at a grazing angle while the root stays violet.
            for j in range(16):
                a=tau*(j+.5)/16
                u,v=cos(a),sin(a)
                pts=[(x+t,y+R*u,R*v) for t,R in [(.074,1.246),(.162,1.362),(.321,1.496),(.53,1.645),(.79,1.718),(1.089,1.746)]]
                pipe('Velum / boundary',pts,.016,'pool',7)
                if j%2:
                    for s in (-1,1):
                        pts=[]
                        for t in np.linspace(0,1,11):
                            q=a+s*(.061+.068*sin(t*pi*.91));R=1.493+.304*sin(t*pi*.58)
                            pts.append((x+.284+t*.669,y+R*cos(q),R*sin(q)))
                        pipe('Velum / capillary',pts,.013,'strip',6)
                with rig('Ripple'+str(j%4),x,y,0):
                    egg('Margin / photocyte',x+1.027,y+1.77*u,1.77*v,.044,.042,.068,'photon'+str(j%4),rx(a),14,7)
        # Membrane between the two central ribs. Its edge is hand traced
        # from the same cross-sections as the bell, so it flexes with them.
        with rig('Canopy'):
            for k in (1,3,5):
                rows=[]
                for t in np.linspace(.106,pi-.106,26):
                    s=sin(t)
                    rows.append([(.483-2.096*cos(t),2.208-.283*t/pi+s*(.717+.69*sin(a)),.914*s*cos(a)) for a in np.linspace(k*pi/8,(k+1)*pi/8,7)])
                face=grid(len(rows),7)
                face=[v for j,v in enumerate(face) if (j+1)%7]
                put('Canopy / thin tissue','glaze',rows,face)
            for j in range(6):
                a=.473+j*.432
                pin(.483-2.096*cos(a),2.208-.283*a/pi+sin(a)*.748,.945*sin(a),.035,'wick')
        for j in range(5):
            X=-3.669+j*.579
            L=1.22-.135*j+.144*cos(j*2.31)
            q=bez([(X,-1.309),(X-.387,-1.912,X+.572,-1.562-L*.55,X+.16,-1.337-L)],23)
            mid=len(q)//2;mx,my=q[mid];u,v=q[-1]
            mat='accent' if j%2 else 'detail'
            with rig('Jelly'+str(j),X,-1.42,0):
                pipe('Feeler / proximal',[(a,b,-.121) for a,b in q[:mid+1]],.061,mat,10)
                egg('Feeler / bend',mx,my,-.121,.062,.066,.062,mat,N=13,V=7)
                with rig('Filament'+str(j),mx,my,-.121):
                    pipe('Feeler / free end',[(a,b,-.121) for a,b in q[mid:]],.052,mat,9)
                    pipe('Feeler / light',[(a,b,-.071) for a,b in q[mid:]],.012,'photon'+str(j%4),6)
                    egg('Photophore',u,v,-.121,.088,.133,.087,'photon'+str(j%4),-.37,N=18,V=9)
                    egg('Photophore / sheath',u,v,-.121,.11,.164,.103,'glaze',-.37,N=18,V=9)
    with rig('InletPearl',3.475,-2.054,.977):
        egg('Inlet / moving bead',3.475,-2.054,.985,.063,.064,.039,'fillMark',N=19,V=9)
