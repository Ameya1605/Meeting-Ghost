try:
    from deepgram import DeepgramClient, LiveTranscriptionEvents, LiveOptions
    print("Success: Standard v3 import")
except ImportError as e:
    print(f"Failed standard: {e}")
    try:
        from deepgram.clients.live.v1 import LiveTranscriptionEvents, LiveOptions
        from deepgram import DeepgramClient
        print("Success: Nested v1 import")
    except ImportError as e2:
        print(f"Failed nested: {e2}")
