from kit import *
# Standard action fittings. Surfaces, handles, chambers and links vary by family.
def aperture(x,y,z,w,h,r=.32,shape='box',border='gold',screws=True):
    """z is the attachment face of the chassis. The well projects forward by .34."""
    fill='glass'
    def P(dx):
        if shape=='oval':return ellipse(x,y,w*.5+dx,h*.5+dx,64,.85)
        if shape=='arch':
            a=w*.5+dx;u=h*.5+dx
            return bez([(x-a,y-u+.24),(x-a*.91,y+u*.38,x-a*.62,y+u,x,y+u),(x+a*.62,y+u,x+a*.91,y+u*.38,x+a,y-u+.24),
                (x+a+.024,y-u,x+a-.26,y-u),(x-a+.26,y-u),(x-a-.017,y-u,x-a,y-u+.24)],12)
        return rectangle(x,y,w+2*dx,h+2*dx,r+dx,8)
    plate('Well / gasket',P(.184),z+.016,.17,'seam',.053)
    plate('Well / shadow',P(.016),z+.103,.055,'screen',.018)
    frame('Window / saddle',P(.173),z+.166,.24,.185,'rim',.041,3)
    frame('Window / piping',P(.123),z+.279,.067,.083,border,.019)
    frame('Window / inlay',P(.042),z+.273,.032,.052,'detail',.012)
    frame('Window / inset',P(.011),z+.188,.121,.021,'gold',.009)
    plate('aquarium',P(-.014),z+.149,.021,'water',.006,1)
    plate('Front crystal',P(.014),z+.296,.091,'window',.042,4)
    if shape=='box':
        if screws:
            for a in (1,-1):
                for b in (1,-1):
                    dx=r-(r+.096)*.71
                    bolt(x+a*(w/2-dx),y+b*(h/2-dx),z+.313,.043)
        for i in range(7):
            box('Register',x+w/2-.095,y+(i-3)*h*.096,z+.33,.045 if i%3 else .112,.017,.012,.006,'cream',.002,N=1,S=1)
    info['well']=dict(x=x,y=y,z=z+.226,w=w,h=h,shape=shape,r=r,outline=P(-.024).round(5).tolist())
    hit('tank',x,y,z+.29,w+.17,h+.17,.23)
def dial(x,y,z,r=.38):
    disk('Wheel / bezel',x,y,z+.046,r*1.1,.137,'dark',.041,N=48)
    ring('Wheel / trim',x,y,z+.11,r*1.015,.026,'gold',N=42)
    disk('Wheel / hub',x,y,z+.12,r*.879,.097,'accent',.032,N=40)
    with rig('Dial',x,y,z+.15):
        disk('Switch',x,y,z+.22,r*.79,.195,'rim',.045,N=36,S=3)
        ring('Switch / enamel',x,y,z+.3,r*.62,r*.073,'gold',N=36)
        disk('Switch / enamel',x,y,z+.31,r*.52,.064,'accent',.021,N=34)
        for t in np.arange(16)*tau/16:
            box('Knurl',x+cos(t)*r*.789,y+sin(t)*r*.789,z+.221,.029,.04,.108,.012,'detail',.008,rot=t,N=1,S=1)
        box('Switch / notch',x,y+r*.202,z+.357,r*.23,r*.98,.051,r*.105,'cream',.015,rot=0,N=3)
        disk('Light',x,y+r*.624,z+.39,r*.106,.026,'glow',.008,N=16)
    hit('dial',x,y,z+.27,r*2.24,r*2.24,.59)
    info['dial']=[x,y,z+.4]
def counter(x,y,z,w=.884,h=.47):
    box('Counting unit',x,y,z+.048,w+.18,h+.16,.16,.202,'rim',.039)
    box('Face trim',x,y,z+.127,w+.09,h+.075,.06,.15,'gold',.016)
    box('Face lens',x,y,z+.161,w+.02,h+.01,.053,.12,'screen',.016)
    info['counter']=[x,y,z+.192,w,h]
    hit('dial',x,y,z+.166,w+.12,h+.16,.26)
    for i in range(5):
        box('Pilot',x+w*(i-2)*.156,y-h*.616,z+.135,.08,.034,.023,.016,'glow',.008,N=2,S=1)
def paw(x,y,z,d=.29):
    egg('Palm',x,y-d*.202,z,d*.48,d*.37,d*.115,'rose',N=18,V=9)
    for i in range(3):
        t=(i-1)*.83
        egg('Toe',x+sin(t)*d*.65,y+cos(t)*d*.545,z,.157*d,.223*d,.092*d,'rose',-t*.58,N=14,V=8)
def handle(x,y,w,h,a,th=.89,form=0):
    # A dovetail grip with side panels, exposed base lip and loading badge.
    info['grip']=[x,y,th/2+.28,a,w,h]
    info['inlet']=[x-sin(a)*(.5*h-.10),y+cos(a)*(.5*h-.10),th/2+.05]
    hit('grip',x,y,0,w*1.083,h*1.01,th+.56,a)
    fillet=min(.38,.21*w)
    with swing(x,y,0,a):
        q=w/2;j=h/2
        p=rounded([(x-q,y+j),(x+q,y+j),(x+q*.85,y+.14),(x+q*1.03,y-j+.13),(x+q*.9,y-j-.01),(x-q*.93,y-j-.01),(x-q*1.05,y-j+.112),(x-q*.847,y+.07)], [.27,.27,.42,.15,.15,.15,.15,.45],6)
        plate('Grip / foundation',p,0,th,'rim',.101,4)
        p2=rounded([(x-q+.06,y+j-.04),(x+q-.06,y+j-.04),(x+q*.758,y+.14),(x+q*.94,y-j+.10),(x-q*.94,y-j+.10),(x-q*.748,y+.07)], [.26,.26,.37,.16,.16,.4],5)
        plate('Handle / shell',p2,0,th+.115,'shell',.092,4)
        for side in (1,-1):
            H=th/2+.07
            box('Grip / edge',x,y-.078,side*H,w*.73,h*.801,.104,fillet,'gold',.03)
            box('Grip / underlay',x,y-.078,side*(H+.046),w*.68,h*.776,.105,fillet*.93,'dark',.03)
            box('Grip / cover',x,y-.078,side*(H+.096),w*.635,h*.751,.157,fillet*.9,'grip',.063,S=4)
            for b in [-1,1]:
                for i in range(3):
                    yy=y-.062+b*h*(.256-.043*i)
                    l=w*(.161+.025*i)
                    if form in (0,1,4):
                        line('Grip line',[(x-l,yy),(x,yy-b*.078,x+l,yy)],side*(H+.178),.015,'gold' if form==0 else 'detail',6)
                    elif form in (2,3):
                        box('Grip rib',x,yy,side*(H+.176),l*2.23,.044,.047,.022,'pad',.018,N=2,S=2)
                    else:
                        for k in range(-2,3):pin(x+.116*k,yy,side*(H+.172),.024,'gold')
            for b in [-1,1]:
                bolt(x+w*.228*b,y-j+.30,side*(H+.045),.05,side)
            # The same raised seal is tactile on both sides.
            r=w*.208
            if form in (2,3):
                box('Hatch',x,y-.038,side*(H+.182),r*2.35,r*1.84,.082,.14,'gold',.019)
                box('Key',x,y-.038,side*(H+.229),r*2.09,r*1.57,.07,.097,'accent',.021)
                for k in [-1,1]:
                    box('Post slot',x,y-.038+k*.053,side*(H+.27),r*(1.35 if k==1 else .85),.037,.026,.017,'cream',.01,N=2,S=2)
            else:
                disk('Hatch',x,y-.036,side*(H+.197),r,.098,'gold',.028,N=36)
                disk('Key',x,y-.036,side*(H+.238),r*.84,.061,'cream',.021,N=32)
                if form in (1,5):
                    ring('Loading port',x,y-.036,side*(H+.274),r*.51,.022,'rim',N=24)
                    star('Load',x,y-.036,side*(H+.291),r*.44,'accent',4,.41)
                elif form==4:
                    for u in np.arange(5)*tau/5:
                        egg('Petal',x+cos(u)*r*.39,y-.036+sin(u)*r*.39,side*(H+.265),r*.29,r*.17,.024,'accent' if info['index']!=4 else 'rim',u,12,6)
                    pin(x,y-.036,side*(H+.284),.043,'gold')
                elif side==1:paw(x,y-.028,H+.28,r*.86)
                else:star('Load',x,y-.036,side*(H+.28),r*.58,'accent',5)
        box('Grip / lock',x,y-j+.031,0,w*2-2*q+.037,.24,th+.131,.095,'dark',.041)
        box('Magazine / release',x,y-j-.051,0,w+.13,.202,th+.115,.091,'accent',.039)
        for i in range(8):
            box('Groove',x+(.5*i-1.75)*w*.19,y-j-.151,0,.044,.04,th*.6,.013,'dark',.009,rot=None,N=2,S=1)
        box('Release signal',x,y-j-.04,th/2+.068,w*.344,.051,.028,.023,'glow',.011)
def guard(left,right,top,h,t=.173,kind=0):
    bot=top-h
    p=rounded([(left-.33,top+.207),(left+.012,top-.21),(left+.26,bot+.3),(left+.598,bot),(right+.44,bot),(right+.58,bot+t+.097),(left+.68,bot+t+.058),(left+.26+t,bot+.375),(left+.095,top+.135)], [.145,.173,.244,.18,.084,.078,.174,.159,.16],6)
    plate('Guard / frame',p,0,.608,'rim',.061)
    if kind in (0,2,4):
        m=clean(p)
        edge=outward(m)[1]
        # inset through line follows the sweep of the guard
        for s in [1,-1]:
            line('Guard / inset',[(left+.03,top-.14),(left+.29,bot+.103,left+.77,bot+.1),(right+.28,bot+.10)],s*.307,.026,'gold',7,12)
        for k in range(4):box('Indicator',left+.874+.137*k,bot+t+.051,0,.079,.036,.31,.016,'detail',.011,N=2,S=2)
    else:
        for side in [1,-1]:
            box('Guard insert',(left+right)/2+.36,bot+t*.67,.307*side,right-left-.49,t*.49,.02,.042,'accent',.008,N=4)
def trigger(x,y,h=1.15,kind=0):
    info['trigger']=[x-.081,y-.537*h,.174]
    hit('trigger',x-.139,y-h*.526,0,1.174,h*1.25,.881)
    with rig('Trigger',x,y,0):
        if kind in (0,1,3,4):
            p=bez([(x-.19,y+.1),(x+.12,y+.094),(x+.32,y-.33*h,x+.16,y-.768*h,x-.339,y-h),
              (x-.518,y-h-.031,x-.556,y-.863*h),(x-.16,y-.595*h,x-.05,y-.347*h,x-.19,y+.10)],10)
        else:
            p=rounded([(x-.204,y+.096),(x+.218,y+.096),(x+.038,y-h*.907),(x-.355,y-h),(x-.438,y-h*.824),(x-.198,y-.475*h)],.106)
        plate('Trigger / arc',p,0,.392,'trigger',.066,4)
        for k in [-1,1]:
            if kind in (0,1,3,4):
                line('Trigger inset',[(x+.037,y-.156),(x+.098,y-.578*h,x-.319,y-.883*h)],k*.199,.017,'sun')
            else:
                for i in range(3):
                    box('Grip',x-.107-i*.045,y-h*(.445+.119*i),k*.198,.144,.033,.028,.01,'gold',.009,N=2,S=1)
            disk('Pivot cap',x,y,.207*k,.199,.083,'alloy',.017,N=24)
            disk('Pivot jewel',x,y,.247*k,.136,.081,'gold',.022,N=24)
            bolt(x,y,.29*k,.075,k)
def barrel(x,y,r,inside=.55,z=0,edge='accent',inner='gold'):
    """Unit facing -x. The anchor is the leading edge of the optical port."""
    port(x-.041,y,z)
    collar('Front bezel',x+.137,y,z,r,r*(1-inside),.313,edge,.055,'x',64,S=4)
    collar('Choke / reflector',x+.05,y,z,r*(inside+.12),r*.136,.107,inner,.022,'x',60)
    collar('Outer rim',x+.224,y,z,r*1.026,r*.132,.057,'gold',.017,'x',56)
    collar('Throat',x+.266,y,z,r*inside,r*.073,.399,'seam',.018,'x',52)
    disk('Dark passage',x+.46,y,z,r*inside,.063,'dark',.009,'x',48)
    ring('Impulse',x+.254,y,z,r*(inside-.074),.024,'glow','x',44)
    for i in range(8):
        a=i*pi/4
        box('Gauge mark',x+.014,y+r*.842*cos(a),z+r*.842*sin(a),.04,r*.135,.034,.019,'cream',.011,rx(a),N=2,S=2)
def vents(x,y,z,count,h,step,m='dark',a=-.235):
    for i in range(count):
        box('Slots',x+(i-(count-1)/2)*step,y,z,.074,h,.03,.037,m,.014,a,N=3,S=2)
def envelope(x,y,z,w,base='cream',edge='accent',rot=0):
    with swing(x,y,z,rot):
        box('Envelope',x,y,z,w,w*.64,w*.134,w*.097,base,.032*w,N=3)
        line('Post flap',[(x-w*.44,y+w*.24),(x,y-w*.04),(x+w*.44,y+w*.24)],z+.071*w,w*.031,edge)
        pin(x,y-w*.045,z+.082*w,.084*w,edge)
def tag(x,y,z,t,w,back=False,bg='dark',fg='cream',a=0):
    side=-1 if back else 1
    box('Enamel plate',x,y,z,w+.21,.23,.052,.09,bg,.021,rot=a,N=4)
    label(t,x,y,z+.028*side,w,.11,fg,a,back)
def charm(x,y,z,kind):
    # A flexible, freely swinging charm. Parent anchor retains the dynamic axis.
    ring('Lanyard / lug',x,y,z,.146,.045,'gold',N=30)
    disk('Pin',x,y,z-.03,.065,.076,'steel',.015,N=20)
    with rig('Charm',x,y,z):
        for s in [-1,1]:
            line('Cord',[(x+.061*s,y-.11),(x+.13*s+.308,y-.72,x+.285,y-1.02)],z,.034,'accent')
        ring('Clasp',x+.288,y-1.11,z,.109,.025,'gold',N=24)
        if kind==0:
            envelope(x+.302,y-1.423,z,.65,'gold','rim',-.166)
            envelope(x+.302,y-1.423,z+.034,.55,'cream','accent',-.166)
        elif kind==4:
            disk('Knot',x+.29,y-1.26,z,.155,.109,'gold',.02,N=28)
            for i in range(-3,4):
                line('Tassel',[(x+.29+i*.024,y-1.323),(x+.28+i*.011,y-1.58,x+.368+i*.066,y-1.98+.014*i*i)],z,.034,'accent' if i%2 else 'rim')
        elif kind==3:
            box('Negative',x+.288,y-1.508,z,.512,.667,.076,.039,'paper',.022,rot=.22)
            box('Film',x+.275,y-1.455,z+.043,.439,.447,.015,.018,'rim',.004,rot=.22)
            star('Film star',x+.259,y-1.471,z+.056,.144,'sun')
        else:
            egg('Bead',x+.294,y-1.363,z,.165,.228,.165,'accent')
            ring('Bead trim',x+.294,y-1.368,z,.168,.02,'gold','y',28)
