# usage: python3 vo.py <tag> <speed>  -> generates, aligns, tightens
import json,urllib.request,base64,sys,subprocess,wave,array
S='/tmp/claude-0/-home-user-Fyt/0d7dcd28-b263-5d70-af6d-d773d39aa786/scratchpad'
tag,speed=sys.argv[1],float(sys.argv[2])
rows=json.load(open(S+'/lines.json')); text=' '.join(r[2] for r in rows)
body=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.5,"similarity_boost":0.75,"style":0.15,"use_speaker_boost":True,"speed":speed}}).encode()
req=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/B9Az3Pwxoz7W9XqHK8yD/with-timestamps?output_format=mp3_44100_128",data=body,headers={"xi-api-key":"proxy-injected","Content-Type":"application/json"})
d=json.load(urllib.request.urlopen(req,timeout=180))
open(f'{S}/vo_{tag}.mp3','wb').write(base64.b64decode(d['audio_base64']))
json.dump({'text':text,'alignment':d['alignment']},open(f'{S}/vo_{tag}_align.json','w'))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{S}/vo_{tag}.mp3','-ar','44100','-ac','1',f'{S}/vo_{tag}.wav'],check=True)
a=d['alignment'];txt=''.join(a['characters']);st=a['character_start_times_seconds'];en=a['character_end_times_seconds']
pos=0;L=[]
for n,est,line in rows:
    i=txt.index(line,pos);j=i+len(line)-1;pos=j;L.append((n,st[i],en[j],line))
w=wave.open(f'{S}/vo_{tag}.wav');sr=w.getframerate();x=array.array('h',w.readframes(w.getnframes()))
BREAK={5:0.5,10:0.5,19:0.55,31:0.55,13:0.3,28:0.35,32:0.3}
out=array.array('h');new=[];t=0.0
for k,(n,s,e,l) in enumerate(L):
    a0=max(0,s-0.04); b=e+0.12 if k<len(L)-1 else min(len(x)/sr,e+0.6)
    if k+1<len(L): b=min(b,L[k+1][1]-0.04)
    # word starts inside this line, re-based
    words=[];cur=None
    for ci in range(txt.index(l, max(0, 0)) if False else 0, 0): pass
    new.append({'n':n,'t':round(t+(s-a0),3),'end':round(t+(e-a0),3),'line':l,'off':a0-t})
    out.extend(x[int(a0*sr):int(b*sr)]);t+=b-a0
    if k+1<len(L):
        g=BREAK.get(n,0.18);out.extend(array.array('h',[0]*int(g*sr)));t+=g
o=wave.open(f'{S}/vo_{tag}_tight.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(out.tobytes());o.close()
json.dump(new,open(f'{S}/vo_{tag}_tight.json','w'))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{S}/vo_{tag}_tight.wav','-b:a','160k',f'{S}/vo_{tag}_tight.mp3'],check=True)
print(tag,'raw',round(en[-1],1),'tight',round(len(out)/sr,1))
