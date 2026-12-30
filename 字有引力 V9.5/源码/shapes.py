from fittings import *
def hand(x,y,w,h,a,d):
    info['grip']=[x,y,d,a,w,h]
    info['inlet']=[x-sin(a)*(.5*h-.09),y+cos(a)*(.5*h-.09),d-.136]
    hit('grip',x,y,.004,w,h,d*2+.125,a)
def action(x,y,h,kind=0):
    info['trigger']=[x-.095,y-.486*h,.157]
    hit('trigger',x-.096,y-.5*h,0,1.041,h*1.165,.854)
    with rig('Trigger',x,y,0):
        if kind==0:
            p=bez([(x-.103,y+.061),(x+.306,y+.218),(x+.349,y-.678*h,x-.203,y-1.045*h,x-.537,y-h),
                (x-.669,y-.907*h),(x-.178,y-.616*h,x-.133,y-.286*h,x-.103,y+.061)],10)
        elif kind==1:
            p=bez([(x-.179,y+.071),(x+.156,y+.071),(x+.192,y-.571*h,x+.242,y-.647*h,x-.136,y-.94*h),
              (x-.619,y-1.24*h,x-.832,y-.745*h,x-.534,y-.552*h),(x-.226,y-.369*h,x-.179,y-.219*h,x-.179,y+.071)],10)
        elif kind==2:
            p=rounded([(x-.224,y+.096),(x+.212,y+.096),(x+.13,y-h*.808),(x-.29,y-h),(x-.429,y-h),(x-.35,y-.584*h)],.081)
        elif kind==3:
            p=bez([(x-.186,y+.075),(x+.154,y+.075),(x+.286,y-.701*h,x-.267,y-h,x-.504,y-h),
                (x-.598,y-.907*h),(x-.185,y-.65*h,x-.138,y-.41*h,x-.186,y+.075)],12)
        elif kind==4:
            p=bez([(x-.104,y+.046),(x+.318,y-.01),(x+.353,y-.732*h,x-.137,y-1.174*h,x-.671,y-.972*h),
             (x-.472,y-.819*h,x-.108,y-.683*h,x-.104,y+.046)],12)
        else:
            p=rounded([(x-.273,y+.042),(x+.196,y+.042),(x+.185,y-h*.656),(x-.326,y-1.056*h),(x-.659,y-h*.736),(x-.228,y-h*.329)],.164)
        plate('Trigger',p,0,.411,'trigger',.043 if kind in(2,3,4) else .092,5)
        for s in (-1,1):
            if kind in (0,3,4):
                line('Lever trim',[(x+.067,y-.119),(x+.05,y-.613*h,x-.381,y-.889*h)],s*.207,.021,'gold')
            if kind in (2,5):
                for j in range(3): box('Button ribs',x-.12-j*.082,y-(.53+j*.085)*h,.199*s,.158,.031,.046,.013,'dark',.012,.635,N=2)
            if kind==1:
                for j in range(3):
                    pin(x-.36+j*.115,y-.721*h+j*.098,s*.201,.059-.012*j,'cream')
            disk('Fulcrum',x,y,.209*s,.163,.077,'rim',.022,N=24)
            disk('Rivet',x,y,.257*s,.082,.043,'accent' if kind==1 else 'gold',.011,N=24)
def shapeWindow(p,x,y,z,w,h,shape='box',r=.17,t=.114,materials=('rim','gold','dark')):
    q=clean(p);n=outward(q)[1]
    def P(a):return q+n*a
    back,rim,inner=materials
    plate('Well / lower',P(t),z+.052,.147,back,.048,4)
    plate('Well / shadow',P(.012),z+.113,.065,'screen',.017,2)
    frame('Side wall',P(t),z+.17,.241,t+.01,back,min(t*.31,.043),3)
    frame('Soft seal',P(t*.74),z+.279,.087,t*.61,rim,t*.23,4)
    frame('Tank / inner',P(.011),z+.213,.157,.031,inner,.011,2)
    plate('Water',P(-.014),z+.158,.02,'water',.006,1)
    plate('Crystal',P(.015),z+.304,.094,'window',.044,5)
    info['well']=dict(x=x,y=y,z=z+.232,w=w,h=h,shape=shape,r=r,outline=P(-.029).round(5).tolist())
    hit('tank',x,y,z+.292,w+.08,h+.08,.163)
def display(x,y,z,w,h,c=.124,m='rim',trim='screen',face='screen'):
    box('Port',x,y,z+.031,w+.111,h+.106,.101,c+.044,m,.042)
    box('Port / under glass',x,y,z+.075,w+.052,h+.054,.084,c+.02,trim,.024)
    box('Port / dial',x,y,z+.117,w,h,.049,c,face,.017)
    info['counter']=[x,y,z+.145,w-.014,h-.014]
def knob(x,y,z,r,depth=.42):
    info['dial']=[x,y,z]
    hit('dial',x,y,z-depth*.5,r*2.39,r*2.39,depth)
def lightning(x,y,z,r,a,m):
    p=vec([[-.46,.81],[.31,.81],[.041,.19],[.51,.21],[-.284,-.925],[-.127,-.06],[-.563,-.041]])*r+[x,y]
    with swing(x,y,z,a):plate('Bolt',p,z,.05,m,.011)
