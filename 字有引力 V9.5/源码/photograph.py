"""Start Cycles after each pair of native files has finished exporting."""
import time,sys,subprocess
from pathlib import Path
base=Path(__file__).resolve().parent
tasks=dict(zip(['post','soda','press','luna','flora','radio'],range(1,7)))
while tasks:
    for n,num in list(tasks.items()):
        src=base/'test'/('forge-'+n+'.log')
        if not src.exists() or ('DONE '+n+' ') not in src.read_text('utf-8',errors='ignore'):continue
        for back in [False,True]:
            ids=[f'{num:02d}{k}' for k in 'AB']
            with (base/'test'/('studio-'+n+('-rear' if back else '-front')+'.log')).open('wb') as f:
                subprocess.run([sys.executable,'-X','utf8','cycles.py','pbr',*ids]+(['back'] if back else []),cwd=base,stdout=f,stderr=subprocess.STDOUT,check=True)
            print('DONE',n,back,flush=True)
        del tasks[n]
    if tasks:time.sleep(4)
