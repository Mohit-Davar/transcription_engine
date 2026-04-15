from app.config import settings
from app.data_writer import DataWriter
from app.logging import get_logger
from app.transcript import Transcript



logger = get_logger()


class Liquid:
    def __init__(self, upload, data_writer: DataWriter):
        self.upload = upload
        self.data_writer = data_writer
        self.model_id = settings.LIQUID_MODEL_ID
        self._model = None
        self._processor = None

    def _load_model(self):
        """Lazy load the model and processor to save resources."""
        if self._model is None:
            try:
                import torch
                from liquid_audio import LFM2AudioModel, LFM2AudioProcessor

                # Try to determine device - wrap this too as is_available() can crash on broken DLLs
                try:
                    device = "cuda" if torch.cuda.is_available() else "cpu"
                except Exception as e:
                    logger.warning(f"(liquid) Device detection failed: {e}. Defaulting to CPU.")
                    device = "cpu"
                
                try:
                    logger.info(f"(liquid) Attempting to load model [{self.model_id}] on {device}...")
                    self._processor = LFM2AudioProcessor.from_pretrained(self.model_id)
                    self._model = LFM2AudioModel.from_pretrained(
                        self.model_id, 
                        device_map=device,
                        torch_dtype=torch.float16 if device == "cuda" else torch.float32
                    ).eval()
                except Exception as e:
                    # Catch everything: WinError 126, DLL mismatches, OOM, etc.
                    if device == "cuda":
                        logger.warning(f"(liquid) Model loading on CUDA failed: {e}. Forcing CPU fallback...")
                        self._processor = LFM2AudioProcessor.from_pretrained(self.model_id)
                        self._model = LFM2AudioModel.from_pretrained(
                            self.model_id, 
                            device_map="cpu",
                            torch_dtype=torch.float32
                        ).eval()
                    else:
                        raise e
                
            except ImportError:
                raise Exception(
                    "liquid-audio library not found. Please run 'pip install liquid-audio'"
                )
            except Exception as e:
                # This catches errors that occur even on CPU fallback or during basic imports
                raise Exception(f"(liquid) Fatal error loading model: {e}")

    def audio_to_text(self, audio_file):
        """Transcribe audio using Liquid AI Sequential generation."""
        self._load_model()
        from liquid_audio import ChatState
        
        logger.info(f"(liquid) Transcribing {audio_file}...")
        
        try:
            # Set up ASR prompt
            chat = ChatState(self._processor)
            chat.new_turn("system")
            chat.add_text("Perform ASR.")
            chat.end_turn()

            # Load audio
            import torchaudio
            wav, sampling_rate = torchaudio.load(audio_file)

            chat.new_turn("user")
            chat.add_audio(wav, sampling_rate)
            chat.end_turn()

            chat.new_turn("assistant")

            # Generate transcription
            full_text = ""
            for t in self._model.generate_sequential(**chat):
                if t.numel() == 1:
                    token_text = self._processor.text.decode(t)
                    full_text += token_text
            
            return {
                "text": full_text.strip(),
                "model": self.model_id
            }
            
        except Exception as e:
            raise Exception(f"(liquid) Error during transcription: {e}")

    def write_to_json_file(self, transcription_service_output, transcript: Transcript):
        """Save raw API response to JSON file."""
        try:
            output_file = self.data_writer.write_json(
                data=transcription_service_output,
                file_path=transcript.output_path_with_title,
                filename="liquid",
            )
            logger.info(f"(liquid) Model output stored at: {output_file}")
            return output_file
        except Exception as e:
            logger.error(f"(liquid) Error writing JSON file: {e}")
            raise

    def finalize_transcript(self, transcript: Transcript) -> None:
        """Process local model output into final transcript text."""
        try:
            output_file = transcript.outputs.get("transcription_service_output_file")
            if not output_file:
                raise Exception("No 'liquid_output' found")

            import json
            with open(output_file) as f:
                output = json.load(f)


            transcript.outputs["raw"] = output.get("text", "")
            
        except Exception as e:
            raise Exception(f"(liquid) Error finalizing transcript: {e}")

    def transcribe(self, transcript: Transcript) -> None:
        """Full transcription flow."""
        try:
            output = self.audio_to_text(transcript.audio_file)
            transcript.outputs["transcription_service_output_file"] = \
                self.write_to_json_file(output, transcript)
            
            self.finalize_transcript(transcript)
        except Exception as e:
            raise Exception(f"(liquid) Error in Liquid AI flow: {e}")
