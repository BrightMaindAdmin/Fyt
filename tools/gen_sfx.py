# House sound kit, part 2: sounds the Lumina library lacks, generated with ElevenLabs Sound Effects -> remotion/public/sfx/el/<name>.mp3
# Search Lumina first (see the whyre-episode skill); add a sound here only for a gap. Peak-normalise new files to -3 dBFS.
# usage: python3 tools/gen_sfx.py [name ...]   (no args = all missing)
import json,urllib.request,sys,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','remotion','public','sfx','el')
SFX={
 'tap':        (0.6,"a plastic bank card tapped on a contactless payment terminal, single short soft plastic click, close up, dry"),
 'chip_wake':  (0.8,"tiny bright electronic power-up sparkle as a microchip wakes, short clean digital shimmer, no melody"),
 'field_on':   (1.2,"soft rising electromagnetic hum as a radio field switches on, smooth, clean, short"),
 'whoosh_a':   (0.7,"quick airy swish transition, soft and clean, no impact"),
 'whoosh_b':   (0.8,"low smooth whoosh pass-by transition, deep and soft"),
 'whoosh_c':   (0.9,"fast upward whoosh riser ending in a soft thump"),
 'whip_down':  (0.8,"fast downward whoosh, falling swish, clean"),
 'blip':       (0.4,"short soft digital data blip, a message arriving, rounded sine tone"),
 'scramble':   (1.2,"digital numbers shuffling and scrambling, fast soft electronic ticking that settles"),
 'key_turn':   (0.8,"small metal key turning in a lock, crisp mechanical click"),
 'stamp_used': (0.6,"rubber stamp slammed onto paper on a wooden desk, firm dry thud"),
 'stamp_ok':   (0.8,"loud heavy rubber stamp slammed hard onto a document on a wooden desk, punchy deep thump, close microphone"),
 'clock_stop': (0.6,"stopwatch button pressed to stop, crisp click with a tiny metallic ring"),
 'vault':      (1.6,"heavy bank vault door mechanism unlocking and swinging open, deep metallic clunks"),
 'check':      (0.4,"soft positive confirmation tick, rounded wooden-sounding UI tock, single"),
 'beep':       (0.5,"single clean electronic beep of a card payment terminal approving a payment"),
 'coins':      (1.0,"a few coins sliding and clinking onto a small pile"),
 'coin_wobble':(0.7,"a stack of coins wobbling and rattling briefly, then settling"),
 'paper_slide':(0.7,"a single sheet of paper sliding across a desk"),
 'paper_stack':(0.9,"a stack of paper knocked square on a desk, two firm taps, close and clear"),
 'snap':       (0.6,"loud sharp crack, a hard plastic bar snapping in half, close and punchy"),
 'power_down': (0.9,"short electronic power down, soft descending tone fading out"),
 'process':    (0.8,"quick soft computer processing chirps, brief data burst"),
 'riser':      (1.4,"fast clean upward riser whoosh, tension building, ends abruptly"),
 'zip':        (1.0,"electric zip, a bright current racing along a wire, clear and present"),
 'reveal':     (0.7,"subtle low soft impact for a reveal, warm thud, short"),
 # history channel (h_ prefix)
 'h_wind':     (20.0,"cold night wind blowing over an open field outside a medieval city, low steady gusts, distant, no music, no voices"),
 'h_spade':    (1.4,"a shovel cutting into wet heavy earth and tossing the soil aside, single scoop, close, dry"),
 'h_bell':     (5.0,"a single distant church bell tolling once, slow death knell, long reverberant decay"),
 'h_thud':     (1.0,"deep soft low muffled thud like a heavy heartbeat, cinematic, short, no reverb tail"),
 'h_cart':     (6.0,"a wooden handcart with creaking wooden wheels rolling slowly over a muddy dirt track"),
 'h_title':    (3.0,"deep dark cinematic impact boom with a low church bell hit, short ominous tail"),
 'h_pop':      (0.4,"soft bubbly cartoon pop, a game card popping onto the screen, light and clean"),
 'h_cross':    (0.6,"quick hard pen scratch crossing out a word on parchment, single stroke"),
 'h_ding':     (0.8,"bright small game level-up ding, single soft chime"),
 'h_scroll':   (1.0,"an old parchment scroll unrolling quickly, papery rustle"),
}
os.makedirs(OUT,exist_ok=True)
names=sys.argv[1:] or [n for n in SFX if not os.path.exists(os.path.join(OUT,n+'.mp3'))]
for n in names:
    d,p=SFX[n]
    body={"text":p,"duration_seconds":max(0.5,d),"prompt_influence":0.6}
    req=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",data=json.dumps(body).encode(),
        headers={"xi-api-key":"proxy-injected","Content-Type":"application/json"})
    try:
        open(os.path.join(OUT,n+'.mp3'),'wb').write(urllib.request.urlopen(req,timeout=120).read()); print('ok',n)
    except urllib.error.HTTPError as e:
        print('ERR',n,e.code,e.read()[:300].decode(errors='replace')); break
