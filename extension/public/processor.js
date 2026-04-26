class PCM16Processor extends AudioWorkletProcessor {
  constructor() {
    super();
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (input.length > 0) {
      const channelData = input[0]; // Take only first channel (Mono)
      
      // Convert Float32 to Int16 PCM
      const pcm16 = new Int16Array(channelData.length);
      for (let i = 0; i < channelData.length; i++) {
        const s = Math.max(-1, Math.min(1, channelData[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }
      
      // Send the buffer back to the main thread
      // We use Transferable Objects for zero-copy performance
      this.port.postMessage(pcm16.buffer, [pcm16.buffer]);
    }
    return true; // Keep the processor alive
  }
}

registerProcessor('pcm16-processor', PCM16Processor);
