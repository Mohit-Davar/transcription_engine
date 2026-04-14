import json
import os
import time

from google import genai
from google.genai.types import GenerateContentConfig, Part

from app import application
from app.config import settings
from app.data_writer import DataWriter
from app.logging import get_logger
from app.transcript import Transcript

logger = get_logger()


class Gemini:
    def __init__(self, upload, data_writer: DataWriter, model="gemini-2.0-flash"):
        self.upload = upload
        self.data_writer = data_writer
        self.model = model
        self.client = genai.Client(api_key=settings.GOOGLE_API_KEY)

    def audio_to_text(self, audio_file):
        logger.info(f"Transcribing audio to text using Gemini API ({self.model})...")
        try:
            # Upload the file to Gemini
            logger.debug(f"Uploading file {audio_file} to Gemini...")
            file_ref = self.client.files.upload(file=audio_file)
            
            # Wait for file to become active
            while file_ref.state == "PROCESSING":
                logger.debug("Gemini file processing...")
                time.sleep(2)
                file_ref = self.client.files.get(name=file_ref.name)
            
            if file_ref.state == "FAILED":
                raise Exception(f"Gemini file processing failed: {file_ref.name}")

            # Generate transcript
            prompt = "Transcribe the audio accurately. Provide the transcript as raw text."
            config = GenerateContentConfig(
                temperature=0.0,
            )
            
            response = self.client.models.generate_content(
                model=self.model,
                contents=[
                    Part.from_uri(file_uri=file_ref.uri, mime_type=file_ref.mime_type),
                    prompt
                ],
                config=config
            )
            
            # Clean up the file from Gemini storage
            try:
                self.client.files.delete(name=file_ref.name)
            except Exception as e:
                logger.warning(f"Failed to delete file from Gemini storage: {e}")

            return {
                "text": response.text,
                "model": self.model,
                "metadata": {
                    "response_id": response.id if hasattr(response, 'id') else None,
                }
            }
        except Exception as e:
            logger.error(f"(gemini) Error transcribing audio to text: {e}")
            raise

    def write_to_json_file(
        self, transcription_service_output, transcript: Transcript
    ):
        transcription_service_output_file = self.data_writer.write_json(
            data=transcription_service_output,
            file_path=transcript.output_path_with_title,
            filename="gemini",
        )
        logger.info(
            f"(gemini) Model output stored at: {transcription_service_output_file}"
        )

        # Add gemini output file path to transcript's metadata file
        if transcript.metadata_file is not None:
            with open(transcript.metadata_file) as file:
                data = json.load(file)
            data["gemini_output"] = os.path.basename(
                transcription_service_output_file
            )
            with open(transcript.metadata_file, "w") as file:
                json.dump(data, file, indent=4)

        return transcription_service_output_file

    def finalize_transcript(self, transcript: Transcript) -> None:
        try:
            if not transcript.outputs["transcription_service_output_file"]:
                raise Exception("No 'gemini_output' found in JSON")
            with open(
                transcript.outputs["transcription_service_output_file"]
            ) as outfile:
                transcription_service_output = json.load(outfile)

            # Gemini typically returns a single block of text
            transcript.outputs["raw"] = transcription_service_output.get("text", "")
        except Exception as e:
            raise Exception(f"(gemini) Error finalizing transcript: {e}")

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
            
            # Gemini response usually doesn't have segments/timestamps easily formatted for SRT 
            # without complex prompting/parsing. For now, we only provide raw output.
            
            self.finalize_transcript(transcript)
        except Exception as e:
            raise Exception(f"(gemini) Error while transcribing: {e}")
