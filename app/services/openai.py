import json
import os

from openai import OpenAI as OpenAIClient

from app import application
from app.config import settings
from app.data_writer import DataWriter
from app.logging import get_logger
from app.transcript import Transcript

logger = get_logger()


class OpenAI:
    def __init__(self, upload, data_writer: DataWriter):
        self.upload = upload
        self.data_writer = data_writer
        self.client = OpenAIClient(api_key=settings.OPENAI_API_KEY)

    def audio_to_text(self, audio_file):
        logger.info("Transcribing audio to text using OpenAI Whisper API...")
        try:
            with open(audio_file, "rb") as audio:
                transcript = self.client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio,
                    response_format="verbose_json",
                )
            # OpenAI's verbose_json response is similar to local whisper results
            # but may need some normalization to match our internal expectation
            return transcript.model_dump()
        except Exception as e:
            logger.error(f"(openai) Error transcribing audio to text: {e}")
            raise

    def write_to_json_file(
        self, transcription_service_output, transcript: Transcript
    ):
        transcription_service_output_file = self.data_writer.write_json(
            data=transcription_service_output,
            file_path=transcript.output_path_with_title,
            filename="openai",
        )
        logger.info(
            f"(openai) Model output stored at: {transcription_service_output_file}"
        )

        # Add openai output file path to transcript's metadata file
        if transcript.metadata_file is not None:
            with open(transcript.metadata_file) as file:
                data = json.load(file)
            data["openai_output"] = os.path.basename(
                transcription_service_output_file
            )
            with open(transcript.metadata_file, "w") as file:
                json.dump(data, file, indent=4)

        return transcription_service_output_file

    def generate_srt(self, data, transcript: Transcript):
        def format_time(time):
            hours = int(time / 3600)
            minutes = int((time % 3600) / 60)
            seconds = int(time % 60)
            milliseconds = int((time % 1) * 1000)
            return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milliseconds:03d}"

        output_file = self.data_writer.construct_file_path(
            file_path=transcript.output_path_with_title,
            filename="openai",
            type="srt",
        )
        logger.info(f"(openai) Writing srt to {output_file}...")
        with open(output_file, "w") as f:
            for index, segment in enumerate(data.get("segments", [])):
                f.write(f"{index + 1}\n")
                f.write(
                    f"{format_time(segment['start'])} --> {format_time(segment['end'])}\n"
                )
                f.write(f"{segment['text'].strip()}\n\n")
        return output_file

    def process_with_chapters(self, transcription_service_output, chapters):
        logger.debug("(openai) Combining transcript with detected chapters...")
        try:
            chapters_pointer = 0
            transcript_pointer = 0
            result = ""
            segments = transcription_service_output.get("segments", [])

            while chapters_pointer < len(chapters) and transcript_pointer < len(
                segments
            ):
                if (
                    chapters[chapters_pointer][1]
                    <= segments[transcript_pointer]["start"]
                ):
                    result = (
                        result
                        + "\n\n## "
                        + chapters[chapters_pointer][2]
                        + "\n\n"
                    )
                    chapters_pointer += 1
                else:
                    result = result + segments[transcript_pointer]["text"]
                    transcript_pointer += 1

            while transcript_pointer < len(segments):
                result = result + segments[transcript_pointer]["text"]
                transcript_pointer += 1

            return result
        except Exception as e:
            logger.error(f"(openai) Error combining chapters: {e}")
            return transcription_service_output.get("text", "")

    def finalize_transcript(self, transcript: Transcript) -> None:
        try:
            if not transcript.outputs["transcription_service_output_file"]:
                raise Exception("No 'openai_output' found in JSON")
            with open(
                transcript.outputs["transcription_service_output_file"]
            ) as outfile:
                transcription_service_output = json.load(outfile)

            has_chapters = len(transcript.source.chapters) > 0
            if has_chapters:
                transcript.outputs["raw"] = self.process_with_chapters(
                    transcription_service_output, transcript.source.chapters
                )
            else:
                transcript.outputs["raw"] = transcription_service_output.get(
                    "text", ""
                )
        except Exception as e:
            raise Exception(f"(openai) Error finalizing transcript: {e}")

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
            transcript.outputs["srt_file"] = self.generate_srt(
                transcription_service_output, transcript
            )
            if self.upload:
                application.upload_file_to_s3(transcript.outputs["srt_file"])
            self.finalize_transcript(transcript)
        except Exception as e:
            raise Exception(f"(openai) Error while transcribing: {e}")
