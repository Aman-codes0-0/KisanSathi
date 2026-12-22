import base64
import logging

logger = logging.getLogger(__name__)


async def transcribe_audio(audio_base64: str, language_code: str = "hi-IN") -> str:
    """
    Convert base64-encoded audio to text using Google Speech-to-Text.
    Falls back gracefully in dev environment.
    """
    if not audio_base64:
        return ""

    try:
        from google.cloud import speech

        client = speech.SpeechClient()
        audio_bytes = base64.b64decode(audio_base64)
        audio = speech.RecognitionAudio(content=audio_bytes)
        config = speech.RecognitionConfig(
            encoding=speech.RecognitionConfig.AudioEncoding.WEBM_OPUS,
            sample_rate_hertz=48000,
            language_code=language_code,
        )
        response = client.recognize(config=config, audio=audio)
        if response.results and response.results[0].alternatives:
            return response.results[0].alternatives[0].transcript
        return ""
    except Exception as e:
        logger.warning(f"Google STT unavailable or failed (dev mode fallback): {e}")
        return ""


async def synthesize_speech(text: str, language_code: str = "hi-IN") -> str:
    """
    Convert text to speech using Google Cloud Text-to-Speech.
    Returns base64-encoded MP3 audio string.
    """
    if not text:
        return ""

    try:
        from google.cloud import texttospeech

        client = texttospeech.TextToSpeechClient()
        synthesis_input = texttospeech.SynthesisInput(text=text)
        voice = texttospeech.VoiceSelectionParams(
            language_code=language_code,
            ssml_gender=texttospeech.SsmlVoiceGender.FEMALE,
        )
        audio_config = texttospeech.AudioConfig(
            audio_encoding=texttospeech.AudioEncoding.MP3
        )
        response = client.synthesize_speech(
            input=synthesis_input, voice=voice, audio_config=audio_config
        )
        return base64.b64encode(response.audio_content).decode("utf-8")
    except Exception as e:
        logger.warning(f"Google TTS unavailable or failed (dev mode fallback): {e}")
        return ""

