"""Router FastAPI untuk Prewarmed Stateful Jupyter Kernel, WebSocket Streaming, dan Variable Inspector."""
from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from app.services.kernel_manager import KernelBusyError, KernelSecurityError, kernel_pool

router = APIRouter(prefix="/api/kernel", tags=["kernel"])


class ExecuteRequest(BaseModel):
    session_id: str
    code: str
    timeout: int = 180


class SessionRequest(BaseModel):
    session_id: str


@router.get("/status")
def kernel_status() -> dict[str, Any]:
    return kernel_pool.status_summary()


@router.post("/execute")
async def execute_code(req: ExecuteRequest) -> dict[str, Any]:
    try:
        return await asyncio.to_thread(kernel_pool.execute_sync, req.session_id, req.code, req.timeout)
    except KernelSecurityError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except KernelBusyError as exc:
        raise HTTPException(status_code=503, detail={"message": str(exc), "fallback": "browser-wasm"}) from exc


@router.post("/restart")
async def restart_kernel(req: SessionRequest) -> dict[str, Any]:
    return await asyncio.to_thread(kernel_pool.restart, req.session_id)


@router.post("/interrupt")
def interrupt_kernel(req: SessionRequest) -> dict[str, Any]:
    return kernel_pool.interrupt(req.session_id)


@router.get("/variables/{session_id:path}")
async def get_variables(session_id: str) -> dict[str, Any]:
    vars_list = await asyncio.to_thread(kernel_pool.get_variables, session_id)
    return {"session_id": session_id, "variables": vars_list}


@router.websocket("/ws/{session_id:path}")
async def kernel_ws(websocket: WebSocket, session_id: str) -> None:
    await websocket.accept()
    try:
        while True:
            payload = await websocket.receive_json()
            action = payload.get("action", "execute")
            if action == "ping":
                await websocket.send_json({"type": "pong"})
                continue
            if action == "restart":
                res = await asyncio.to_thread(kernel_pool.restart, session_id)
                await websocket.send_json({"type": "restarted", **res})
                continue
            if action == "interrupt":
                res = kernel_pool.interrupt(session_id)
                await websocket.send_json({"type": "interrupted", **res})
                continue
            if action == "variables":
                v = await asyncio.to_thread(kernel_pool.get_variables, session_id)
                await websocket.send_json({"type": "variables", "variables": v})
                continue

            code = payload.get("code", "")
            cell_id = payload.get("cell_id", "")
            timeout = int(payload.get("timeout", 180))
            async for event in kernel_pool.execute_stream(session_id, code, timeout=timeout):
                await websocket.send_json({"cell_id": cell_id, **event})
    except WebSocketDisconnect:
        return
