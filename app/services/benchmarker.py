import time
import os
import re
from typing import List, Dict, Any, Optional
from youtube_transcript_api import YouTubeTranscriptApi
import jiwer
from app.transcript import Transcript, Source, Video
from app.data_writer import DataWriter
from app import services
from app.logging import get_logger

logger = get_logger()

class Benchmarker:
    def __init__(self, data_writer: DataWriter):
        self.data_writer = data_writer
        self.available_services = {
            "openai": services.OpenAI,
            "gemini": services.Gemini,
            "sarvam": services.Sarvam,
            "deepgram": services.Deepgram,
            "smallestai": services.SmallestAI,
            "cohere": services.Cohere,
            "liquid": services.Liquid,
            "whisper": services.Whisper
        }

    def get_ground_truth(self, video_id: str) -> Optional[str]:
        """Fetch manual subtitles from YouTube as ground truth."""
        try:
            logger.info(f"Fetching ground truth for video: {video_id}")
            # Try to get manual transcripts first
            transcript_list = YouTubeTranscriptApi().list(video_id)
            
            # Find manual english transcript
            try:
                manual_transcript = transcript_list.find_manually_created_transcript(['en'])
                data = manual_transcript.fetch()
            except:
                # Fallback to any manual transcript or auto-generated if allowed?
                # For now, let's try to find ANY manual one, or first English auto
                try:
                    data = transcript_list.find_transcript(['en']).fetch()
                    logger.warning(f"No manual transcript found for {video_id}, using auto-generated.")
                except:
                    return None
            
            return " ".join([item.text for item in data])
        except Exception as e:
            logger.error(f"Error fetching ground truth: {e}")
            return None

    def get_video_info(self, youtube_url: str) -> Dict[str, Any]:
        """Fetch video metadata and caption availability info."""
        video_id = self._extract_video_id(youtube_url)
        try:
            transcript_list = YouTubeTranscriptApi().list(video_id)
            has_manual = False
            has_auto = False
            
            try:
                transcript_list.find_manually_created_transcript(['en'])
                has_manual = True
            except:
                pass
                
            try:
                transcript_list.find_generated_transcript(['en'])
                has_auto = True
            except:
                pass

            return {
                "video_id": video_id,
                "has_manual_captions": has_manual,
                "has_auto_captions": has_auto,
                "status": "ready" if has_manual or has_auto else "no_captions"
            }
        except Exception as e:
            logger.error(f"Error checking video info: {e}")
            return {"video_id": video_id, "status": "error", "message": str(e)}

    def normalize_stt_text(self, text: str) -> str:
        """Standard industry normalization for STT benchmarking."""
        if not text:
            return ""
        # 1. Lowercase
        text = text.lower()
        # 2. Remove parentheticals and tags like (Laughter), [Music], etc.
        # These are common in captions but not produced by most STT models
        text = re.sub(r'\([^)]*\)', '', text)
        text = re.sub(r'\[[^\]]*\]', '', text)
        # 3. Remove punctuation (standard Levenshtein benchmarks ignore punctuation)
        # We keep spaces
        text = re.sub(r'[^\w\s]', '', text)
        # 4. Canonicalize whitespace
        text = " ".join(text.split())
        return text

    def run_benchmark(self, youtube_url: str, selected_services: List[str]) -> Dict[str, Any]:
        """
        Run multiple transcription services on a YouTube video and compare results.
        """
        video_id = self._extract_video_id(youtube_url)
        ground_truth = self.get_ground_truth(video_id)
        
        # Setup source and transcript
        source = Video(Source(source_file=youtube_url, loc="benchmarks", local=False, title=None, date=None, tags=[], category=[], speakers=[], preprocess=True))
        transcript = Transcript(source)
        
        # Download and process audio once
        audio_file, tmp_dir = transcript.process_source()
        
        results = {
            "video_id": video_id,
            "title": transcript.title,
            "ground_truth": ground_truth,
            "norm_ground_truth": self.normalize_stt_text(ground_truth) if ground_truth else None,
            "ground_truth_available": ground_truth is not None,
            "runs": {}
        }

        for service_name in selected_services:
            if service_name not in self.available_services:
                continue
                
            logger.info(f"Benchmarking service: {service_name}")
            start_time = time.time()
            
            try:
                # Instantiate service with correct signature
                service_class = self.available_services[service_name]
                
                if service_name == "whisper":
                    srv = service_class(model="tiny.en", upload=False, data_writer=self.data_writer)
                elif service_name == "deepgram":
                    srv = service_class(summarize=False, diarize=False, upload=False, data_writer=self.data_writer)
                elif service_name == "smallestai":
                    srv = service_class(diarize=False, upload=False, data_writer=self.data_writer)
                else:
                    # Generic (upload, data_writer) pattern for OpenAI, Gemini, Sarvam, Cohere, Liquid
                    srv = service_class(upload=False, data_writer=self.data_writer)
                
                # Run transcription
                srv.transcribe(transcript)
                end_time = time.time()
                
                duration = end_time - start_time
                text = transcript.outputs.get("raw", "")
                
                run_metrics = {
                    "duration": round(duration, 2),
                    "text_length": len(text),
                    "text": text,
                    "norm_text": self.normalize_stt_text(text)
                }
                
                if ground_truth:
                    # Normalize both texts for fair comparison
                    norm_gt = self.normalize_stt_text(ground_truth)
                    norm_hyp = self.normalize_stt_text(text)

                    # Calculate granular WER metrics using normalized text
                    wer_metrics = jiwer.process_words(norm_gt, norm_hyp)
                    run_metrics["wer"] = round(wer_metrics.wer, 4)
                    run_metrics["cer"] = round(jiwer.cer(norm_gt, norm_hyp), 4)
                    
                    # Add detailed breakdown
                    ref_words = norm_gt.split()
                    hyp_words = norm_hyp.split()
                    
                    alignment_segments = []
                    # process_words returns matches for one pair
                    for chunk in wer_metrics.alignments[0]:
                        alignment_segments.append({
                            "type": chunk.type,
                            "ref": " ".join(ref_words[chunk.ref_start_idx:chunk.ref_end_idx]),
                            "hyp": " ".join(hyp_words[chunk.hyp_start_idx:chunk.hyp_end_idx])
                        })
                    
                    # Split into blocks of 10 for better UI alignment
                    alignment_blocks = [alignment_segments[i:i + 10] for i in range(0, len(alignment_segments), 10)]

                    run_metrics["breakdown"] = {
                        "substitutions": wer_metrics.substitutions,
                        "deletions": wer_metrics.deletions,
                        "insertions": wer_metrics.insertions,
                        "hits": wer_metrics.hits,
                        "alignment_blocks": alignment_blocks
                    }
                
                results["runs"][service_name] = run_metrics
                
            except Exception as e:
                logger.error(f"Failed benchmark for {service_name}: {e}")
                results["runs"][service_name] = {"error": str(e)}

        return results

    def _extract_video_id(self, url: str) -> str:
        if "v=" in url:
            return url.split("v=")[1].split("&")[0]
        elif "youtu.be/" in url:
            return url.split("youtu.be/")[1].split("?")[0]
        return url
