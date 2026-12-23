class MicProbe extends AudioWorkletProcessor {
  constructor(){super();this.chunk=new Float32Array(1024);this.offset=0;}
  process(input){
    const samples=input[0]?.[0];
    if(!samples?.length)return true;
    let from=0;
    while(from<samples.length){
      const count=Math.min(samples.length-from,this.chunk.length-this.offset);
      this.chunk.set(samples.subarray(from,from+count),this.offset);
      this.offset+=count;from+=count;
      if(this.offset===this.chunk.length){this.port.postMessage(this.chunk,[this.chunk.buffer]);this.chunk=new Float32Array(1024);this.offset=0;}
    }
    return true;
  }
}
registerProcessor('mic-probe',MicProbe);
