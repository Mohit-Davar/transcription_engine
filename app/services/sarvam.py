import json
import os
import time

from sarvamai import SarvamAI

from app import application
from app.config import settings
from app.data_writer import DataWriter
from app.logging import get_logger
from app.transcript import Transcript

logger = get_logger()


class Sarvam:
    def __init__(self, upload, data_writer: DataWriter, model="saaras:v3"):
        self.upload = upload
        self.data_writer = data_writer
        self.model = model
        # The SDK uses api_subscription_key
        self.client = SarvamAI(api_subscription_key=settings.SARVAM_API_KEY)

    def audio_to_text(self, audio_file):
        logger.info(f"Transcribing audio to text using Sarvam AI ({self.model})...")
        try:
            # For longer files, Sarvam recommends Batch API. 
            # If the SDK supports automatic batching or long-running calls, great.
            # Otherwise, we use the simple transcribe method.
            with open(audio_file, "rb") as audio:
                response = self.client.speech_to_text.transcribe(
                    file=audio,
                    model=self.model,
                    mode="transcribe"
                )
            
            # response is typically a dict or object with the transcript
            return response
        except Exception as e:
            logger.error(f"(sarvam) Error transcribing audio to text: {e}")
            raise

    def write_to_json_file(
        self, transcription_service_output, transcript: Transcript
    ):
        transcription_service_output_file = self.data_writer.write_json(
            data=transcription_service_output,
            file_path=transcript.output_path_with_title,
            filename="sarvam",
        )
        logger.info(
            f"(sarvam) Model output stored at: {transcription_service_output_file}"
        )

        # Add sarvam output file path to transcript's metadata file
        if transcript.metadata_file is not None:
            with open(transcript.metadata_file) as file:
                data = json.load(file)
            data["sarvam_output"] = os.path.basename(
                transcription_service_output_file
            )
            with open(transcript.metadata_file, "w") as file:
                json.dump(data, file, indent=4)

        return transcription_service_output_file

    def finalize_transcript(self, transcript: Transcript) -> None:
        try:
            if not transcript.outputs["transcription_service_output_file"]:
                raise Exception("No 'sarvam_output' found in JSON")
            with open(
                transcript.outputs["transcription_service_output_file"]
            ) as outfile:
                transcription_service_output = json.load(outfile)

            # Sarvam response structure usually has 'transcript' or 'text'
            transcript.outputs["raw"] = transcription_service_output.get("transcript", transcription_service_output.get("text", ""))
        except Exception as e:
            raise Exception(f"(sarvam) Error finalizing transcript: {e}")

    def transcribe(self, transcript: Transcript) -> None:
        try:
            transcription_service_output = self.audio_to_text(
                transcript.audio_file
            )
            transcript.outputs["transcription_service_output_file"] = (
                self.write_to_json_file(
                    transcription_service_output, transcript
                )
            )
            self.finalize_transcript(transcript)
        except Exception as e:
            raise Exception(f"(sarvam) Error while transcribing: {e}")
