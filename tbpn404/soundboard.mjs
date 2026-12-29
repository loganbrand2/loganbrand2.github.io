// Recorded audio credits and licenses: /assets/audio-credits.txt.
// Show-specific slots stay empty until official source files are verified.
export const SOUND_CUES = {
  start: { src: null, volume: .4, maxSeconds: 2.5 },
  tyler: { src: null, volume: .45, maxSeconds: 2.5 },
  gong: { src: 'assets/funding-gong.mp3', volume: .095, maxSeconds: 9 },
  power: { src: 'assets/power-applause.mp3', volume: .12, maxSeconds: 3.2 },
  runway: { src: 'assets/runway-boo.mp3', volume: .10, maxSeconds: 2.8 },
  record: { src: null, volume: .5, maxSeconds: 3 },
  crash: { src: null, volume: .4, maxSeconds: 2 },
};
export class ShowSoundboard {
  constructor(enabled=()=>false,cues=Object.keys(SOUND_CUES),{requireRouting=false}={}){
    this.requireRouting=requireRouting;
    this.enabled=enabled;this.current=null;this.timer=null;this.lastPlayed=-Infinity;this.generation=0;
    this.clips=new Map();this.sources=new Map();
    for(const [name,config] of Object.entries(SOUND_CUES))if(cues.includes(name)&&config.src){const clip=new Audio(config.src);clip.preload='auto';clip.volume=config.volume;clip.load();this.clips.set(name,clip);}
  }
  connect(context,destination){
    // Every recording enters the same compressor and limiter as arcade tones.
    for(const [name,clip] of this.clips){
      if(this.sources.has(name))continue;
      const source=context.createMediaElementSource(clip);
      const gain=context.createGain();gain.gain.value=SOUND_CUES[name].volume;
      source.connect(gain);gain.connect(destination);clip.volume=1;
      this.sources.set(name,{source,gain});
    }
  }
  play(cue,{priority=false,onError=()=>{}}={}){
    const config=SOUND_CUES[cue],clip=this.clips.get(cue);
    if(!this.enabled()||!clip||(this.requireRouting&&!this.sources.has(cue)))return false;
    const now=performance.now();if(!priority&&now-this.lastPlayed<8000)return false;
    this.stop();const generation=this.generation;this.current=clip;this.lastPlayed=now;
    const failed=()=>{if(generation!==this.generation||this.current!==clip)return;this.stop();if(this.enabled())onError();};
    this.timer=setTimeout(()=>this.stop(),config.maxSeconds*1000);
    try{void clip.play().catch(failed);}catch{failed();}
    return true;
  }
  stop(){
    this.generation++;clearTimeout(this.timer);this.timer=null;
    if(this.current){this.current.pause();this.current.currentTime=0;this.current=null;}
  }
}

// A modest shared output level; no media element bypasses this path in the game.
export const MIX_LEVEL=.35; // Includes headroom for the compressor's automatic makeup gain.
export const MIX_CEILING=.12; // -18.4 dBFS sample peak, even for simultaneous cues.
export function createAudioMix(context,destination=context.destination){
  const input=context.createGain(),compressor=context.createDynamicsCompressor(),master=context.createGain(),limiter=context.createWaveShaper();
  compressor.threshold.value=-12;compressor.knee.value=6;compressor.ratio.value=8;
  compressor.attack.value=.003;compressor.release.value=.16;
  master.gain.value=MIX_LEVEL;
  const curve=new Float32Array(8193);
  for(let i=0;i<curve.length;i++){const value=i*2/(curve.length-1)-1;curve[i]=Math.max(-MIX_CEILING,Math.min(MIX_CEILING,value));}
  limiter.curve=curve;limiter.oversample='none';
  input.connect(compressor);compressor.connect(master);master.connect(limiter);limiter.connect(destination);
  return {input,compressor,master,limiter};
}
export function scheduleTone(context,destination,{frequency,duration=.1,type='sine',volume=.025,delay=0},onEnd=()=>{}){
  const oscillator=context.createOscillator(),gain=context.createGain(),at=context.currentTime+delay;
  oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,at);
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(volume,at+.005);
  gain.gain.setValueAtTime(volume,at+Math.min(.045,duration*.45));
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  oscillator.connect(gain);gain.connect(destination);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();onEnd(oscillator);};
  oscillator.start(at);oscillator.stop(at+duration+.01);return oscillator;
}

const powerNotes=notes=>notes.flatMap((frequency,i)=>[
  {frequency,duration:i===notes.length-1?.27:.13,type:'square',volume:.038,delay:i*.065},
  {frequency:frequency*2,duration:.1,type:'triangle',volume:.018,delay:i*.065+.025},
]);
export const SYNTH_CUES={
  jump:[{frequency:260,duration:.065,type:'triangle',volume:.065}],
  token:[{frequency:840,duration:.07,type:'sine',volume:.045}],
  ramp:powerNotes([523.25,659.25,783.99,1046.5,1318.51]),
  crowdstrike:powerNotes([392,523.25,659.25,783.99,1046.5,1567.98]),
  gong:[95,151,219,312,463,677,931].map((frequency,i)=>({frequency,duration:4.5-i*.35,type:'sine',volume:.035/(1+i*.5),delay:i<2?0:.015})),
  record:[{frequency:130,duration:.12,type:'triangle',volume:.065},...[660,830,990].map((frequency,i)=>({frequency,duration:.25,type:'sine',volume:.045,delay:.15+i*.1}))],
  crash:[{frequency:100,duration:.22,type:'sawtooth',volume:.045}],
};
