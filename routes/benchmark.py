from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import uuid

from app.services.benchmarker import Benchmarker
from app.data_writer import DataWriter
from app.logging import get_logger

logger = get_logger()
router = APIRouter(tags=["Benchmark"])

# In-memory storage for benchmark results (simplified for now)
benchmark_results = {}

class BenchmarkRequest(BaseModel):
    youtube_url: str
    services: List[str]

class BenchmarkStatus(BaseModel):
    id: str
    status: str
    results: Optional[Dict[str, Any]] = None

@router.get("/info")
async def get_info(url: str):
    try:
        writer = DataWriter("local_models/")
        bench = Benchmarker(writer)
        return bench.get_video_info(url)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/start")
async def start_benchmark(request: BenchmarkRequest, background_tasks: BackgroundTasks):
    task_id = str(uuid.uuid4())
    benchmark_results[task_id] = {"status": "processing", "results": None}
    
    def run_async_benchmark(tid, url, svcs):
        try:
            # We need a data writer. For benchmarks, we can use a temporary or specific directory.
            writer = DataWriter("local_models/")
            bench = Benchmarker(writer)
            results = bench.run_benchmark(url, svcs)
            benchmark_results[tid] = {"status": "completed", "results": results}
        except Exception as e:
            logger.error(f"Benchmark task {tid} failed: {e}")
            benchmark_results[tid] = {"status": "failed", "error": str(e)}

    background_tasks.add_task(run_async_benchmark, task_id, request.youtube_url, request.services)
    
    return {"task_id": task_id}

@router.get("/status/{task_id}")
async def get_benchmark_status(task_id: str):
    if task_id not in benchmark_results:
        raise HTTPException(status_code=404, detail="Benchmark task not found")
    return benchmark_results[task_id]
