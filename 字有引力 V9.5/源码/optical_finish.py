"""Folding camera standards and cold-coated focus lens."""
from craft import *
def accordion(y):
    # Deep folded leather, continuous around all four corners. Blunted crests
    # alternate with shadow troughs on a tapering frustum. Fold and ribs share
    # the film plane as their datum.
    with rig('Bellows',-1.062,y,0):
        loops=[]
        for j in range(10):
            X=-1.237-j*.267
            R=2.354-j*.04
            for u,d in [(.139,.263),(.117,.224),(.052,.055),(.022,.011),(.002,0),(-.019,.008),(-.041,.048),(-.109,.213)]:
                q=rectangle(y,0,R-d,R-.079-d,.097,5)
                loops.append(np.column_stack((np.full(len(q),X+u),q)))
            # The edge binding follows the moving skin, including four
            # mitred caps where the fold changes direction at each corner.
            q=rectangle(y,0,R+.002,R-.077,.1,5)
            pipe('Leather / crest',[(X+.002,b,c) for b,c in q],.012,'foldEdge',6,True)
            for k in range(4):
                a=q[6*k:6*k+6]
                pipe('Leather / bound corner',[(X+.002,b,c) for b,c in a],.022,'rosewood',6)
            valley=rectangle(y,0,R-.264,R-.343,.093,3)
            pipe('Leather / valley',[(X+.139,b,c) for b,c in valley],.011,'felt',5,True)
        outer=loops[::-1]
        inner=[ring.copy() for ring in loops]
        for q in inner:
            q[:,1]=y+(q[:,1]-y)*.959
            q[:,2]*=.958
        piece=put('Bellows / continuous pleats','calf',outer+inner,grid(len(loops)*2,len(loops[0]),True))
        diagonal(piece,pi/2,.829)
    for s in (-1,1):
        box('Bench / rail',-2.526,-.651,s*.73,3.514,.142,.141,.048,'shadowBrass',.037)
        box('Bench / edge',-2.526,-.603,s*.799,3.486,.033,.031,.014,'brightBrass',.009,N=3)
    for j in range(2):
        X=-1.87-j*1.466
        with rig('Hinge'+str(j),X,.527,0):
            for s in (-1,1):
                disk('Scissor / spindle',X,.527,s*1.287,.046,.234,'shadowBrass',.009,N=22,S=1)
                disk('Scissor / spacer',X,.527,s*1.281,.102,.041,'shadowBrass',.008,N=24,S=1)
                disk('Scissor / facing washer',X,.527,s*1.397,.146,.032,'shadowBrass',.009,N=26,S=1)
                ring('Scissor / lip',X,.527,s*1.413,.126,.011,'brightBrass',N=26,V=6)
                disk('Scissor / cap',X,.527,s*1.431,.094,.046,'brightBrass',.013,N=24)
                bolt(X,.527,s*1.454,.052,s,'steel')
        for k in (-1,1):
            with rig(('BarUp' if k>0 else 'BarDown')+str(j),X,.527,0):
                for s in (-1,1):
                    Z=s*(1.283+.063*k)
                    with swing(X,.527,0,k*.601):
                        box('Scissor / rod',X,.527,Z,.119,2.573,.064,.057,'gold',.019,N=4)
                        box('Scissor / bead',X,.527,Z+s*.032,.034,2.142,.011,.005,'brightBrass',.004,N=2,S=1)
                        for sign in (-1,1):
                            C=.527+sign*1.2865
                            disk('Scissor / eye',X,C,Z,.091,.084,'shadowBrass',.018,N=23)
                            if k>0:
                                disk('Scissor / through rivet',X,C,Z-s*.063,.047,.249,'shadowBrass',.006,N=16,S=1)
                                pin(X,C,Z+s*.059,.068,'brightBrass')
    with rig('Standard',-3.893,y,0):
        for X,r,d,m in [(-3.893,2.417,.302,'shell'),(-4.012,2.301,.128,'gold')]:
            box('Standard',X,y,0,d,r,r,.079,m,.043)
        for s in (-1,1):
            box('Focus slide / runner',-3.829,-.593,s*.72,.343,.262,.314,.07,'accent',.023)
            box('Front standard / hinge',-3.877,.617,s*1.215,.158,2.299,.093,.064,'shadowBrass',.031)
            for n in (-1,1):
                pin(-3.877,.617+n*1.04,1.266*s,.062,'brightBrass')

def make():
    y=.643
    with rig('Hood'):
        for k in [0,1]:
            with skin(k):
                x=-5.191
                disk('Optics / front cement',x+.112,y,0,.916,.033,'coating',.014,'x',86)
                # A second, off-axis reflection/refraction with a darker edge.
                arcpts=[(x+.056,y+.828*cos(t),.828*sin(t)) for t in np.linspace(.297,1.156,32)]
                pipe('Optics / inner glint',arcpts,.009,'wick',7)
                for j in range(3):
                    ring('Optics / light trap',x+.011+j*.051,y,0,1.048,.021,'felt','x',72,7)
        with skin(0):
            pipe('Optics / violet return',[(x+.093,y+.786*cos(t),.786*sin(t)) for t in np.linspace(.682,1.63,23)],.013,'coating',7)
            # Rounded, asymmetric highlights sitting inside the lens.
            egg('Optics / second reflection',-5.094,y+.56,.291,.019,.052,.16,'glaze',rx(.581),24,8)
            for j in range(4):
                t=j*pi/2+.785
                egg('Lens / olive screw',-5.734,y+1.485*cos(t),1.485*sin(t),.019,.034,.034,'lipSteel',rx(t),14,8)
        with skin(1):
            for X,r in [(-5.65,1.39),(-5.162,1.244)]:
                around_x(ring('Filter / knurled edge',X,y,0,r,.019,'brightBrass','x',94,8),X,y)
    with skin(0):
        with rig('Focus'):
            # Two scalloped edges of the rubber grip, with angularly offset cuts.
            for j in range(35):
                t=tau*j/35+.024
                for s in [-1,1]:
                    box('Focus / short knurl',-3.369+s*.437,y+1.319*cos(t),1.319*sin(t),.176,.024,.031,.009,'graphiteRubber',.008,rx(t)@ry(s*.261),N=2,S=1)
            for X in (-3.924,-2.814):
                around_x(ring('Focus / silver wire',X,y,0,1.302,.017,'lipSteel','x',94,7),X,y)
        with rig('Lens'):
            for j in range(12):
                a=-.627+j*.102
                box('Lens / index',-1.786,y+1.247*sin(a),1.247*cos(a),.039,.033,.029,.013,'accent' if j==6 else 'lipSteel',.009,rx(-a),N=2,S=1)
            ring('Focus / gasket',-2.746,y,0,1.195,.026,'felt','x',80)
        x=3.286;y0=-1.641
        with swing(x,y0,0,.401):
            for s in (-1,1):
                for j in range(6):
                    box('Film / sprocket',x+s*.24,y0-.527+j*.131,.873,.045,.048,.023,.012,'dark',.006,N=2,S=1)
                pin(x+s*.318,y0-.681,.915,.032,'wick')
    with skin(1):
        x=3.286;y0=-1.641
        with swing(x,y0,0,.401):
            ring('Compass / seat',x,y0-.177,.913,.293,.031,'shadowBrass',N=46)
            for j in range(16):
                a=j*tau/16+.18
                pin(x+.281*cos(a),y0-.177+.281*sin(a),.938,.014,'brightBrass')
            pin(x,y0-.177,.961,.044,'fillMark')
        with rig('Handle'):
            for j in range(14):
                t=tau*j/14
                box('Winder / edge',4.464+.141*cos(t),.51+.141*sin(t),1.558,.02,.019,.208,.009,'brightBrass',.006,t,N=2,S=1)
        for j in range(5):
            pin(.824+j*.432,1.787,1.056,.037,'brightBrass')
