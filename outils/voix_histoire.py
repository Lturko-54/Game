# Les voix des répliques réécrites (outils/histoire_textes.json). Léa : Kyutai Pocket TTS « estelle » ; Morvan, Keller, Thomas, FERROX : Piper.
# usage : PIPER=<dossier des .onnx> python voix_histoire.py   (depuis la racine du dépôt ; paquets pocket-tts, piper-tts, faster-whisper, scipy, soundfile, ffmpeg)
import os,io,re,sys,json,wave,zlib,difflib,subprocess,unicodedata,tempfile,numpy as np,soundfile as sf
from math import gcd
from scipy.signal import stft,istft,butter,sosfilt,resample,resample_poly
SR=44100;VX='canopee/voix/';G=VX+'monstres/';W=tempfile.mkdtemp()+'/';rg=np.random.default_rng(11)
T=json.load(open('outils/histoire_textes.json'));seul=sys.argv[1:];REFAIRE=set(T.get('refaire',[]))
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),x)
lp=lambda x,a,o=2:sosfilt(butter(o,a,'lowpass',fs=SR,output='sos'),x)
hp=lambda x,a,o=2:sosfilt(butter(o,a,'highpass',fs=SR,output='sos'),x)
lis=lambda x,n:np.convolve(x,np.ones(n)/n,'same')
pit=lambda x,p:resample(x,int(len(x)/p))
def mp3(x,f,br='56k'): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,f],input=np.clip(x,-1,1).astype('f4').tobytes(),check=True)
def duree(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout or 2)
# ---------- qu'entend-on ? ----------
from faster_whisper import WhisperModel
WH=WhisperModel('small',device='cpu',compute_type='int8')
nu=lambda t:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode())
def audio(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy()
def ecoute(f): return ' '.join(s.text for s in WH.transcribe(audio(f),language='fr',beam_size=2,condition_on_previous_text=False)[0])
def note(t,f): return difflib.SequenceMatcher(None,nu(t),nu(ecoute(f))).ratio()
# ---------- Léa (mêmes réglages que la voix d'origine) ----------
def rogner(x,s=.012):
    m=np.convolve(np.abs(x),np.ones(441)/441,'same');i=np.where(m>s*m.max())[0];a=max(0,i[0]-1300);b=min(len(x),i[-1]+3500);x=x[a:b].copy();x[:300]*=np.linspace(0,1,300);x[-1500:]*=np.linspace(1,0,1500);return x
def niveler(x,cible=-18.5):
    e=np.sqrt(np.convolve(x*x,np.ones(2205)/2205,'same'))+1e-5;r=np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean());x=x*np.clip((e/r)**-.28,.55,1.7);r=np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean());x=x*10**(cible/20)/r;return np.where(np.abs(x)>.75,np.sign(x)*(.75+.22*np.tanh((np.abs(x)-.75)/.22)),x)
def traiter(x,sr,radio,k):
    g=gcd(SR,sr);x=resample_poly(x,SR//g,sr//g);x=hp(rogner(x),75);r_=np.random.default_rng(zlib.crc32(k.encode()))
    if radio:
        y=bp(x,190,5400);y=np.tanh(y/np.abs(y).max()*1.25)/1.25*np.abs(x).max();x=niveler(.82*y+.18*x);n=len(x);o=bp(r_.normal(0,1,n+5200),400,4800);o*=.0042/np.sqrt((o**2).mean());o[1600:1600+n]+=x;o[:500]*=np.linspace(0,1,500);o[-900:]*=np.linspace(1,0,900);return o
    x=niveler(x);o=np.r_[np.zeros(300),x,np.zeros(2600)];d=o.copy()
    for r,a in((1130,.055),(2210,.035),(3790,.02)): d[r:]+=o[:-r]*a
    return d
_M=None
def lea(k,t,f,radio,br):
    global _M,_S
    if _M is None:
        from pocket_tts import TTSModel
        _M=TTSModel.load_model(language='french_24l');_S=_M.get_state_for_audio_prompt('estelle')
    best=None
    for e in range(4):
        x=_M.generate_audio(_S,t.replace('…','...')).numpy().astype('f4').ravel();p=W+'p.wav';sf.write(p,x,_M.sample_rate);c=note(t,p);D=len(x)/_M.sample_rate;n=c-max(0,D-(len(t)/11.5+1.6))*.12
        if best is None or n>best[0]: best=(n,x,c)
        if e>=1 and best[2]>=.93: break
    mp3(traiter(best[1],_M.sample_rate,radio,k),f,br);return best[2]
# ---------- Piper : les enregistrements et FERROX ----------
from piper import PiperVoice,SynthesisConfig
P=os.environ.get('PIPER','.')+'/';Tom=PiperVoice.load(P+'tom.onnx');Upm=PiperVoice.load(P+'upmc.onnx')
def dit(v,t,**k):
    b=io.BytesIO();w=wave.open(b,'wb');v.synthesize_wav(t,w,syn_config=SynthesisConfig(**k));w.close();b.seek(0);w=wave.open(b);x=np.frombuffer(w.readframes(w.getnframes()),'i2')/32768;x=resample(x,int(len(x)*SR/w.getframerate()));k=np.where(np.abs(x)>.01)[0];x=x[max(0,k[0]-900):k[-1]+1800] if len(k) else x;return x/(np.abs(x).max()+1e-6)
def etir(x,r,G_=1400):
    n=int(len(x)*r);w=np.hanning(2*G_);o=np.zeros(n+2*G_);nr=np.zeros(n+2*G_)
    for a in range(0,n,G_):
        b=min(int(a/r),max(0,len(x)-2*G_));s=x[b:b+2*G_];o[a:a+len(s)]+=s*w[:len(s)];nr[a:a+len(s)]+=w[:len(s)]
    return (o/np.maximum(nr,.2))[:n]
def echo(z,L,q=14000):
    o=np.zeros(len(z)+q);o[:len(z)]=z
    for d,a in L:o[d:d+len(z)]+=z*a
    return o
def fin(o,g=1.35):
    o=o/np.abs(o).max();o=np.tanh(o*g)/np.tanh(g)*.93;k=np.where(np.abs(o)>.006)[0];return o[max(0,k[0]-400):k[-1]+2500]
def dicta(t,v,kw,h,es=0):
    x=dit(v,t,length_scale=1.02-.02*es,noise_scale=.55,**kw);x=pit(x,h);n=len(x);tt=np.arange(n)/SR;x=np.interp((np.arange(n)+np.sin(2*np.pi*.7*tt)*30).clip(0,n-1),np.arange(n),x);y=bp(x,150,5200,2);y=np.tanh(y/np.abs(y).max()*1.3)*.8;q=bp(rg.normal(0,1,n+16000),900,6000);q/=np.abs(q).max();o=np.zeros(n+16000);o[8000:8000+n]=y;o+=q*.012+np.sin(2*np.pi*50*np.arange(n+16000)/SR)*.012
    for p in(300,n+15000): o[p-200:p+700]+=rg.normal(0,1,900)*np.exp(-np.arange(900)/90)*.5
    return fin(o,1.1)
def ironstitch(t,P_=(.74,.55,.22,.16)):
    p,ch,hu,cr=P_;x=dit(Tom,t,length_scale=.95);a=pit(x,p);n=len(a);tt=np.arange(n)/SR;env=lis(np.abs(a),700);env/=env.max();z=a*.95
    for q,g,d0 in((.60,.62,900),(1.18,.42,1500),(.9,.5,500)):
        b=etir(pit(x,q),q/p);b=np.resize(np.r_[b,np.zeros(3000)],n);j=np.interp(np.arange(n),np.linspace(0,n,max(4,n//9000)),rg.uniform(-420,420,max(4,n//9000)));z+=np.interp((np.arange(n)-d0+j).clip(0,n-1),np.arange(n),b)*g*ch
    s=sum(np.sign(np.sin(2*np.pi*f*tt+f))*1/(i+1) for i,f in enumerate((50,100.4,150.7,301)));b=np.zeros(n)
    for lo,hi in((150,400),(400,800),(800,1500),(1500,2700),(2700,4800)): b+=bp(s,lo,hi)*lis(np.abs(bp(a,lo,hi)),420)*3.2
    b/=np.abs(b).max()+1e-6;k=np.zeros(n)
    for _ in range(int(n/SR*9)+1):
        i=rg.integers(0,n);L=min(rg.integers(150,900),n-i);k[i:i+L]+=rg.normal(0,1,L)*np.exp(-np.arange(L)/L*5)*env[i]
    k=hp(k,1800);k/=np.abs(k).max()+1e-6;z=np.tanh(z*1.6)*.62+b*hu*1.6+k*cr;z=z+lp(z,170)*.7+bp(z,1900,5200)*.6
    return fin(echo(z,((310,.26),(457,-.2),(2600,.14),(6100,.09),(11800,.06)),15000))
# ---------- fabrication ----------
PIERRE=(Upm,dict(speaker_id=1));BANDES={'thomas9':(Tom,{},.98),'keller11':(Tom,{},.92),'morvan9':(*PIERRE,.93),'morvan11':(*PIERRE,.93)}
def refais(k,t,f,radio,br):
    if k.startswith('mur'):
        x=pit(dit(Tom,t,length_scale=1.3,noise_scale=.5),.88);y=x*.85+echo(x,((2100,.3),(4300,.18)),0)*.25 if False else echo(x,((2100,.3),(4300,.18)),6000);mp3(fin(bp(y,120,4200,2),1.1),f,br);return note(t,f)
    return lea(k,t,f,radio,br)
if __name__=='__main__':
    for k,t in T['guide'].items():
        if not seul or k in seul: print('guide',k,round(lea(k,t,VX+k+'.mp3',True,'56k'),2),flush=True)
    js=open('canopee/jeu.js').read();line=js[js.index('const TXT'):].split('\n')[0]+' '+open('canopee/labo.js').read().split('const TX = {')[1].split('\n')[0]
    for k in T.get('refaire',[])+['couloir']:
        if '/' in k or k in T['guide'] or (seul and k not in seul): continue
        m=re.search(r'\b'+k.replace('l_radio','radio').replace('l_pose','pose').replace('l_cuve','cuve')+r''': (?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")''',line)
        if not m: print('sans texte',k);continue
        t=re.sub(r'^Léa : « | »$','',(m[1] or m[2]).replace("\\'","'"))
        print('refait',k,round(lea(k,t,VX+k+'.mp3',True,'56k'),2),flush=True)
    for k,t in T['morvan'].items():
        if not seul or k in seul: mp3(dicta(t,*PIERRE,.93),VX+k+'.mp3');print('morvan',k,round(note(t,VX+k+'.mp3'),2),flush=True)
    for p in('lea','lea8','lea9','lea10','lea11','lea12','recousu'):
        new=T.get(p,{});j=json.load(open(G+p+'.json'));b=open(G+p+'.bin','rb').read();o={};r=b''
        for k,(txt,a,l,d) in j.items():
            x=b[a:a+l];t=new.get(k);red=p+'/'+k in REFAIRE
            if red and t is None: t=txt
            if t is not None and (not seul or k in seul) and (t!=txt or red):
                f=W+k+'.mp3'
                if p=='recousu': mp3(ironstitch(t),f);c=note(t,f)
                elif k in BANDES: v,kw,h=BANDES[k];mp3(dicta(t,v,kw,h),f,'32k');c=note(t,f)
                else: c=refais(k,t,f,p in('lea8','lea9','lea10','lea12'),'64k')
                x=open(f,'rb').read();txt=t;d=round(duree(f),2);print(p,k,round(c,2),flush=True)
            o[k]=[txt,len(r),len(x),d];r+=x
        if new or any(r_.startswith(p+'/') for r_ in REFAIRE): json.dump(o,open(G+p+'.json','w'),ensure_ascii=False,separators=(',',':'));open(G+p+'.bin','wb').write(r)
    print('FINI')
