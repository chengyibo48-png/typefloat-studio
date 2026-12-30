"""Local finishes shared by the offline Blender and WebGL renderers."""
from kit import *
import kit as K

def around_x(p,x,y,z=0,s=1):
    # A seamless grain flowing around the wood/brass rim. Unlike a planar cut,
    # every growth line follows the radius without a seam at twelve o'clock.
    a,b,c=(p['v']-[x,y,z]).T
    r=np.hypot(b,c)
    p['weft']=np.column_stack(((b*.31+c*.52)*s,(a*.67+r*.86)*s))
    return p

def along_x(p,y,z=0,s=1):
    x,b,c=(p['v']-[0,y,z]).T
    angle=np.arctan2(b,c)
    # front face and reverse meet on the underside; no cylindrical UV wrap.
    p['weft']=np.column_stack((x*s,(b-c*.136+.025*np.sin(angle*5))*s))
    return p

def diagonal(p,a,s=1):
    p['weft']=(p['v']@rz(a))[:,:2]*s
    return p

def weft(p):
    if 'weft' in p:return p['weft']
    return p['v'][:,:2]*.751

def inset(name,coords,z,r,mat,start=0,end=1):
    points=bez(coords,16)
    first=int(start*(len(points)-1));last=int(end*(len(points)-1))
    return pipe(name,[(x,y,z) for x,y in points[first:last+1]],r,mat,6)

def enamels(i,k,table,traits):
    c=SERIES[i]['skins'][k]['colors']
    def paint(m,color,kind,rough=None,metal=None,coat=None,em=0,alpha=1):
        a,b,d=traits[kind]
        table[m]=[color,a if metal is None else metal,b if rough is None else rough,d if coat is None else coat,kind,em,alpha]
    # Separate recipes for the worked face, the worn edge and its recess.
    paint('lipSteel','D8C7A5' if i in (0,4) else 'CFD6D2','steel',.23)
    paint('shadowBrass','734221','bronze',.43,.77,.09)
    paint('brightBrass','F2BF70','brass',.204,.89,.27)
    paint('wick',c[7],'gel',.236,.02,.49,.32)
    paint('audioInlay',['E4D6AB','DEC49A','CDEEE2','B5E1E4','E7C3A4','B4D6EA','A3BAC3','DDB67D','E7BDA6','D8D197','E5C292','D8BEDD'][2*i+k],'enamel',.4,.102,.13)
    paint('fillMark',c[6],'enamel',.29,.035,.38,.045)
    if i==0:
        paint('die','9D2D32' if k==0 else '542F22','rubber',.56,.025,.088)
        paint('porcelain','FDEBCD','ceramic',.28,.01,.41)
        paint('wax','D53030','resin',.22,.034,.6,.04)
        paint('board','F2CF91','paper',.7)
        if k:
            paint('shell',c[0],'paint',.42,.016,.21)
            paint('rim',c[1],'bronze',.391,.79,.12)
            paint('gold',c[4],'brass',.321,.88,.11)
            for j in range(5):paint('cabin'+str(j),'FFB74C','glass',.236,.02,.61,.216)
        else:
            paint('accent',c[2],'enamel',.267,.019,.43)
            paint('shell',c[0],'ceramic',.316,.013,.39)
    if i==1:
        paint('lagoon','27898C','silicone',.423,.0,.134)
        paint('mould','ECA72E','silicone',.53,.0,.117)
        paint('pool','97FFF1' if k else '7CEEE0','gel',.199,.0,.476,.217 if k else .046)
        if k:
            paint('bell','613E91','gel',.332,.0,.306)
            paint('pearl','9166BA','gel',.254,.0,.38)
            paint('rim',c[1],'suede',.624,.0,.068)
            for j in range(4):paint('photon'+str(j),['77FCCF','C9B9FF','FFA5E9','69E5FF'][j],'gel',.261,.0,.541,.38)
        else:
            paint('lime','ECFF85','gel',.255,.0,.346,.094)
            paint('accent',c[2],'silicone',.486,.0,.143)
            paint('detail',c[3],'gel',.284,.0,.514)
    if i==2:
        paint('platen','14232B','rubber',.712,.0,.041)
        if k:
            paint('cork','B48A54','suede',.652,.0,.03)
            paint('inkBlue','113674','paint',.469)
            paint('graphite','5878A4','anodized',.477)
            paint('shell',c[0],'ceramic',.314,.012,.422)
        else:
            paint('pulpInk','262829','paper',.821,.01,0)
            paint('paperShadow','D8BA86','paper',.756)
            paint('boardInk','783B29','wrinkle',.753,.0,.051)
            paint('keyRed',c[2],'resin',.265,.013,.316)
            paint('keyHoney',c[3],'resin',.256,.012,.365)
    if i==3:
        paint('felt','19131C' if k else '111821','velvet',.824,.01,.02)
        paint('coating','CE7735' if k else '5275BE','glass',.17,.025,.35,.016,.117)
        if k:
            paint('calf','862432','leather',.585,.0,.101)
            paint('foldEdge','A23F42','leather',.486,.0,.146)
            paint('rosewood','6B3225','wood',.392,.03,.309)
        else:
            paint('graphiteRubber','202B31','rubber',.551,.019,.069)
            paint('shell',c[0],'anodized',.397,.69,.14)
            paint('gold',c[4],'silver',.242,.94,.127)
    if i==4:
        if k:
            paint('bambooTube','90AE84','bamboo',.391,.0,.263)
            paint('nodeEdge','D7B874','bamboo',.307,.02,.164)
            paint('hole','172D2D','suede',.84,.0,.0)
            paint('fibre','ADC39C','bamboo',.433,.0,.172)
            paint('hemp','DFC38B','linen',.615,.01,.075)
        else:
            for name,col in [('petalPink','F599A3'),('petalShade','9B2A49'),('petalIvory','FFEAC1'),('silkPink','EF899A'),('silkRed','912743'),('silkEdge','FFD39E')]:
                paint(name,col,'silk',.412 if 'petal' in name else .368,.035,.109)
    if i==5:
        paint('feltBass','211E19' if not k else '100F25','rubber',.76,.0,.02)
        if k:
            paint('brushed','B9C0D2','silver',.318,.879,.144)
            paint('rim',c[1],'rubber',.586,.015,.092)
            paint('weave','3D3453','mesh',.706,.19,.034)
            for j,t in enumerate(['5FCFCA','68FAEB','74CDF5','AEACFF','FF98D0','FF769E']):
                paint('meter'+str(j),t,'gel',.218,.058,.389,.226)
        else:
            paint('yarn','E1B979','linen',.774)
            paint('flax','EFCF98','linen',.763)
            paint('paperFold','926339','paper',.841)
            paint('paperCone','D6A974','paper',.776,.012,.018)
            paint('weave','D8AC7A','paper',.79,.0,.022)
            paint('grilleMat','E0BB85','mesh',.756,.064,.068)
            paint('wood','D49455','wood',.329,.032,.351)
            paint('walnut','8F4F32','wood',.393,.012,.271)
            paint('wrap','644436','leather',.491,.0,.136)
    return table

def recolor(i):
    # Never change material by its display name across unrelated parts.
    for p in parts:
        name=p['name'];m=p['m']
        if i==0:
            if name=='Front bezel':around_x(p,-5.502,.716,s=1.34)
            if name=='Lamp' and p['skin']==1:p['m']='cabin'+str(max(0,min(4,int(round((p['v'][:,0].mean()+1.169)/.546)))))
            if name=='Porcelain dial':p['m']='porcelain'
            if name=='Gold rim':p['m']='shadowBrass'
            if name=='Quartz':p['m']='lens'
            if name in ('Lanyard / lug','Hub') and m=='gold':p['m']='brightBrass'
        if i==1:
            if name=='Crown jelly':p['m']='bell'
            if name=='Lappet' and m=='sun':p['m']='pearl'
            if name=='Rubber ripples':p['m']='pad'
            if name=='Radial canal':p['m']='pool'
        if i==2:
            if name=='Delivery roll':p['m']='platen'
            if name=='Shadow':p['m']='keyRed' if m=='accent' else 'keyHoney'
            if name=='Printed column' and m=='dark':p['m']='pulpInk'
            if name=='Scale' and p['skin']==1:p['m']='paper'
        if i==3:
            if name=='Cassette':diagonal(p,.401+pi/2,.519)
            if name=='Leather palm':
                diagonal(p,.401+pi/2,.68)
            if name in ('Lens trim','Focus ring','Heliar','Lens line','Lock ring'):
                around_x(p,0,.643,s=1.13)
            if name=='Flute' and p['skin']==0:p['m']='graphiteRubber'
        if i==4:
            if name=='Bamboo stave':diagonal(p,pi/2+.651,.647)
            if name=='Node':along_x(p,float(p['v'][:,1].mean()),s=.858)
        if i==5:
            if name in ('Front baffle','Quarter round','Front edge','Inset ring','Flexure','Rubber roll','Baffle rim'):
                around_x(p,-5.457,.268,s=1.123)
            if name in ('Tape','Cassette box'):diagonal(p,.418+pi/2,.573)
            if name=='Leather wrap':p['m']='wrap'
            if name=='Equalizer' and p['skin']==0:p['m']='grilleMat'
            if name=='Damped grip':diagonal(p,.418+pi/2,.77)
            if name=='Guard' and m=='gold' and p['skin']==1:
                p['m']='brushed';along_x(p,.268,s=.897)
            if name=='Dished diaphragm':
                if p['skin']==0:p['m']='paperCone'
                p['weft']=p['v'][:,1:]*.839
