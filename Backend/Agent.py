import asyncio
from livekit import rtc, api
from google import genai
import numpy as np
from Rag import get_context
from config import LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, GEMINI_API_KEY


def create_token(api_key, api_secret, room_name="voice-room"):
    """Create a LiveKit access token using the official API"""
    token = api.AccessToken(api_key, api_secret)
    token.with_identity("voice-agent")
    token.with_name("Voice Agent")
    token.with_grants(api.VideoGrants(
        room_join=True,
        room=room_name,
        can_publish=True,
        can_subscribe=True
    ))
    return token.to_jwt()


async def main():
    # Create Join Token manually
    token = create_token(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, "voice-room")

    room = rtc.Room()

    await room.connect(LIVEKIT_URL, token)
    print("Agent joined room!")

    # Output audio to user
    audio_source = rtc.AudioSource(sample_rate=24000, num_channels=1)
    out_track = rtc.LocalAudioTrack.create_audio_track("agent-audio", audio_source)
    await room.local_participant.publish_track(out_track)

    # Gemini Streaming Session
    client = genai.Client(api_key=GEMINI_API_KEY)
    config = {"response_modalities": ["AUDIO"]}
    
    async with client.aio.live.connect(model="models/gemini-2.0-flash-exp", config=config) as gsession:
        shutdown_event = asyncio.Event()
        
        async def handle_gemini():
            try:
                async for msg in gsession.receive():
                    if shutdown_event.is_set():
                        break
                        
                    if hasattr(msg, "text") and msg.text:
                        txt = msg.text
                        print("User said:", txt)

                        try:
                            # Run blocking get_context in thread pool to avoid blocking event loop
                            ctx = await asyncio.to_thread(get_context, txt)
                            await gsession.send({"text": f"Use this context:\n{ctx}"})
                        except RuntimeError as e:
                            if "Event loop is closed" in str(e):
                                print("Event loop closed, stopping Gemini handler")
                                break
                            raise

                    if hasattr(msg, "data") and msg.data:
                        pcm = np.frombuffer(msg.data, dtype=np.int16)

                        frame = rtc.AudioFrame(
                            data=pcm.tobytes(),
                            sample_rate=24000,
                            num_channels=1,
                            samples_per_channel=len(pcm)
                        )

                        try:
                            await audio_source.capture_frame(frame)
                        except RuntimeError as e:
                            if "Event loop is closed" in str(e):
                                print("Event loop closed, stopping audio capture")
                                break
                            raise
            except Exception as e:
                print(f"Error in handle_gemini: {e}")
            finally:
                shutdown_event.set()

        async def handle_user_audio():
            try:
                while not room.remote_participants and not shutdown_event.is_set():
                    await asyncio.sleep(0.1)

                if shutdown_event.is_set():
                    return

                for p in room.remote_participants.values():
                    for pub in p.track_publications.values():
                        if pub.kind == rtc.TrackKind.KIND_AUDIO:
                            await pub.set_subscribed(True)

                            if pub.track:
                                async for frame in rtc.AudioStream(pub.track):
                                    if shutdown_event.is_set():
                                        break
                                        
                                    try:
                                        await gsession.send({
                                            "mime_type": "audio/pcm",
                                            "data": frame.data.tobytes()
                                        })
                                    except RuntimeError as e:
                                        if "Event loop is closed" in str(e):
                                            print("Event loop closed, stopping user audio handler")
                                            break
                                        raise
            except Exception as e:
                print(f"Error in handle_user_audio: {e}")
            finally:
                shutdown_event.set()

        await asyncio.gather(handle_gemini(), handle_user_audio(), return_exceptions=True)


if __name__ == "__main__":
    asyncio.run(main())
