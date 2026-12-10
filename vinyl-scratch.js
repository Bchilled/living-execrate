class VinylScratch extends AudioWorkletProcessor {
  constructor(){
    super();this.channels=[];this.pos=0;this.target=0;this.remaining=0;this.active=false;this.envelope=0;this.token=-1;
    this.port.onmessage=({data:m})=>{
      if(m.type==="load"){this.channels=m.channels;this.token=m.token;this.active=false;this.remaining=0;this.envelope=0;this.port.postMessage({type:"ready",token:m.token});return}
      if(m.token!==this.token)return;
      if(m.type==="begin"){this.pos=this.target=m.position*sampleRate;this.remaining=0;this.active=true;this.envelope=0}
      if(m.type==="move"&&this.active){this.target=m.position*sampleRate;this.remaining=Math.max(1,Math.round(sampleRate*Math.max(.008,Math.min(.09,m.seconds))))}
      if(m.type==="end"){this.active=false;this.remaining=0}
    };
  }
  process(inputs,outputs){
    const out=outputs[0];if(!out?.length)return true;
    for(let i=0;i<out[0].length;i++){
      const moving=this.active&&this.remaining>0&&this.channels.length>0;
      const desired=moving?1:0;this.envelope+=(desired-this.envelope)*(desired?0.1:0.035);
      const j=Math.floor(this.pos),f=this.pos-j;
      for(let c=0;c<out.length;c++){
        const ch=this.channels[c%Math.max(1,this.channels.length)];
        out[c][i]=ch&&j>=0&&j<ch.length-1?(ch[j]+(ch[j+1]-ch[j])*f)*this.envelope:0;
      }
      if(moving){this.pos+=(this.target-this.pos)/this.remaining;this.remaining--;}
    }
    return true;
  }
}
registerProcessor("vinyl-scratch",VinylScratch);