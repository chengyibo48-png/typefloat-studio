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
            with rig('FilmBubble',x+.092,y,0):
                # The bead remains inside the throat through the full stretch.
                lathe('Bubble / water skin',x+.092,y,0,[(-.265,.005),(-.264,.043),(-.248,.173),(-.207,.338),(-.137,.51),(-.061,.639),(-.008,.708),(.018,.735),(.026,.729),(.005,.697),(-.049,.631),(-.121,.504),(-.19,.332),(-.234,.172),(-.25,.043),(-.251,.005)],'lens','x',80,closed=True)
                for j in range(3):
                    a=.66+j*.306
                    pts=[(x-.046-j*.031,y+(.522-.064*j)*cos(t),(.522-.064*j)*sin(t)) for t in np.linspace(a,a+.19-.05*j,8)]
                    pipe('Shimmer / bead',pts,.017 if j==0 else .011,'strip',7)
            for j in range(11):
                a=2*pi*(j+.396)/11
                t=.01+.019*sin(3*a)
                egg('Mouth / dew',x-.144,y+.995*cos(a),.995*sin(a),.031,.054+t,.064+t,'glaze',rx(a),14,8)
        with rig('PumpHead'):
            ring('Pump / parting seam',-3.741,-.987,0,.511,.013,'lagoon','x',48,7)
            ring('Pump / pressure seal',-3.867,-.987,0,.406,.026,'mould','x',48,8)
            collar('Pump / shoulder',-3.622,-.987,0,.472,.081,.055,'lagoon',.012,'x',48)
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
                pulp=egg('Lime / vesicle',X+R*cos(q),Y+R*sin(q),.285,.067,.032,.022,'lime' if (i+j)%3 else 'pool',q,13,6)
                pulp['weft']=((pulp['v']-[X,Y,.285])@rz(q))[:,:2]*[.59,1.84]
                egg('Lime / juice cell',X+.238*cos(q),Y+.238*sin(q),.283,.083,.023,.02,'lime',q,12,6)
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
            for k in range(8):
                rows=[]
                for t in np.linspace(.106,pi-.106,20):
                    s=sin(t)
                    row=[]
                    for sign in (1,-1):
                        for h in np.linspace(0,1,6)[::sign]:
                            a=(h+k)*pi/8
                            w=sin(h*pi)
                            radial=s*(1-.031*w)+sign*s*(.026-.016*w)
                            row.append((.483-2.096*cos(t),2.208-.283*t/pi+s*.717+radial*.719*sin(a),.938*radial*cos(a)))
                    rows.append(row)
                face=grid(len(rows),12)+[tuple(range(11,-1,-1)),tuple(range(228,240))]
                face=[tuple(reversed(v)) for v in face]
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
                egg('Feeler / anchor',X,-1.318,-.121,.125,.161,.136,'bell',-.234,N=18,V=8)
                ring('Feeler / collar',X-.066,-1.412,-.121,.078,.018,'wick','y',20,7,rz(-.348))
                pipe('Feeler / proximal',[(a,b,-.121) for a,b in q[:mid+1]],.061,mat,10)
                egg('Feeler / bend',mx,my,-.121,.062,.066,.062,mat,N=13,V=7)
                with rig('Filament'+str(j),mx,my,-.121):
                    pipe('Feeler / free end',[(a,b,-.121) for a,b in q[mid:]],.052,mat,9)
                    pipe('Feeler / light',[(a,b,-.071) for a,b in q[mid:]],.012,'photon'+str(j%4),6)
                    egg('Photophore',u,v,-.121,.088,.133,.087,'photon'+str(j%4),-.37,N=18,V=9)
                    egg('Photophore / sheath',u,v,-.121,.11,.164,.103,'glaze',-.37,N=18,V=9)
        for sign in (-1,1):
            collar('Pearl / socket',3.475,-2.054,sign*.956,.237,.048,.064,'dark',.011,N=36)
            ring('Pearl / iridescent edge',3.475,-2.054,sign*.984,.213,.011,'pearl',N=38,V=7)
    with rig('InletPearl',3.475,-2.054,.977):
        egg('Inlet / moving bead',3.475,-2.054,.985,.063,.064,.039,'fillMark',N=19,V=9)
