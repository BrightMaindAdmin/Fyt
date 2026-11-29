# Generate one replacement line in the pilot voice, with context for matching prosody.
# usage: python3 gen_line.py <out_prefix> "<text>" "<previous_text>" "<next_text>"
import json,urllib.request,base64,sys
VOICE='B9Az3Pwxoz7W9XqHK8yD'
SETTINGS={"stability":0.5,"similarity_boost":0.75,"style":0.15,"use_speaker_boost":True,"speed":1.1}
out,text,prev,nxt=sys.argv[1:5]
body={"text":text,"model_id":"eleven_multilingual_v2","voice_settings":SETTINGS}
if prev: body["previous_text"]=prev
if nxt: body["next_text"]=nxt
req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
  data=json.dumps(body).encode(),headers={"xi-api-key":"proxy-injected","Content-Type":"application/json"})
d=json.load(urllib.request.urlopen(req,timeout=120))
open(out+'.mp3','wb').write(base64.b64decode(d['audio_base64']))
json.dump({'text':text,'alignment':d['alignment']},open(out+'.json','w'))

print(out,round(d['alignment']['character_end_times_seconds'][-1],2))
