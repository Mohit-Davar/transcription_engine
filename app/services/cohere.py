import json
import os

import cohere

from app import application
from app.config import settings
from app.data_writer import DataWriter
from app.logging import get_logger
from app.transcript import Transcript


logger = get_logger()


class Cohere:
    def __init__(self, upload, data_writer: DataWriter):
        self.upload = upload
        self.data_writer = data_writer
        self.model = "cohere-transcribe-03-2026"
        self.api_key = settings.COHERE_API_KEY

    def audio_to_text(self, audio_file):
        """Send audio to Cohere Transcribe API."""
        logger.info(f"Transcribing audio to text using Cohere [{self.model}]...")

        try:
            co = cohere.ClientV2(api_key=self.api_key)

            with open(audio_file, "rb") as f:
                response = co.audio.transcriptions.create(
                    model=self.model,
                    language="en",  # Default to English as per user request
                    file=f,
                )

            # Convert response to dict for storage
            # The SDK response object might need conversion
            return {
                "text": response.text,
                "model": self.model,
            }
        except Exception as e:
            raise Exception(f"(cohere) Error transcribing audio to text: {e}")

    def write_to_json_file(
        self, transcription_service_output, transcript: Transcript
    ):
        """Save raw API response to JSON file."""
        try:
            output_file = self.data_writer.write_json(
                data=transcription_service_output,
                file_path=transcript.output_path_with_title,
                filename="cohere",
            )
            logger.info(f"(cohere) Model output stored at: {output_file}")

            if transcript.metadata_file is not None:
                with open(transcript.metadata_file) as file:
                    data = json.load(file)
                data["cohere_output"] = os.path.basename(output_file)
                with open(transcript.metadata_file, "w") as file:
                    json.dump(data, file, indent=4)

            return output_file
        except Exception as e:
            logger.error(
                f"(cohere) Error writing JSON file for {transcript.title}: {e}"
            )
            raise

    def finalize_transcript(self, transcript: Transcript) -> None:
        """Process API response into final transcript text."""
        try:
            if not transcript.outputs["transcription_service_output_file"]:
                raise Exception("No 'cohere_output' found")

            with open(
                transcript.outputs["transcription_service_output_file"]
            ) as f:
                transcription_service_output = json.load(f)

            logger.info(
                f"(cohere) Finalizing transcript "
                f"[chapters={len(transcript.source.chapters) > 0}]..."
            )

            # Cohere currently returns full text without timestamps
            transcript.outputs["raw"] = transcription_service_output.get(
                "text", ""
            )

        except Exception as e:
            raise Exception(f"(cohere) Error finalizing transcript: {e}")

    def transcribe(self, transcript: Transcript) -> None:
        """Full transcription flow."""
        try:
            transcription_service_output = self.audio_to_text(
                transcript.audio_file
            )

            transcript.outputs["transcription_service_output_file"] = (
                self.write_to_json_file(
                    transcription_service_output, transcript
                )
            )

            if self.upload:
                # Optional: generate SRT if requested, but Cohere doesn't
                # provide timestamps for now.
                pass

            self.finalize_transcript(transcript)
        except Exception as e:
            raise Exception(f"(cohere) Error while transcribing: {e}")
