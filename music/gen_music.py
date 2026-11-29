# Generate the pilot's music bed with ElevenLabs Music. usage: python3 gen_music.py <out.mp3> <length_s> "<prompt>"
import json,urllib.request,sys
out,length,prompt=sys.argv[1],float(sys.argv[2]),sys.argv[3]
body={"prompt":prompt,"music_length_ms":int(length*1000),"model_id":"music_v1","force_instrumental":True}
req=urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",data=json.dumps(body).encode(),
  headers={"xi-api-key":"proxy-injected","Content-Type":"application/json"})
try:
    r=urllib.request.urlopen(req,timeout=300); open(out,'wb').write(r.read()); print('ok',out)
except urllib.error.HTTPError as e:
    print(e.code,e.read()[:600].decode(errors='replace'))
